<?php

namespace App\Services\Omtecht;

use DOMDocument;
use DOMElement;
use DOMNode;
use DOMXPath;
use RuntimeException;
use ZipArchive;

class OmtechtWorkbookReader
{
    private const MAIN_NS = 'http://schemas.openxmlformats.org/spreadsheetml/2006/main';

    private const REL_NS = 'http://schemas.openxmlformats.org/officeDocument/2006/relationships';

    private const PACKAGE_REL_NS = 'http://schemas.openxmlformats.org/package/2006/relationships';

    private const DRAWING_NS = 'http://schemas.openxmlformats.org/drawingml/2006/spreadsheetDrawing';

    private const DRAWING_MAIN_NS = 'http://schemas.openxmlformats.org/drawingml/2006/main';

    /**
     * Read product rows and their embedded picture objects without writing files.
     *
     * @return array{worksheets: list<string>, rows: list<array<string, mixed>>, images: list<array<string, mixed>>, errors: list<string>}
     */
    public function read(string $workbookPath): array
    {
        if (! is_file($workbookPath) || ! is_readable($workbookPath)) {
            throw new RuntimeException("Workbook is not readable: {$workbookPath}");
        }

        $zip = new ZipArchive;
        if ($zip->open($workbookPath, ZipArchive::RDONLY) !== true) {
            throw new RuntimeException('The workbook is not a readable .xlsx archive.');
        }

        try {
            $sharedStrings = $this->readSharedStrings($zip);
            $workbook = $this->xml($zip, 'xl/workbook.xml');
            $workbookRelationships = $this->relationships($zip, 'xl/_rels/workbook.xml.rels');
            $worksheets = [];
            $rows = [];
            $images = [];
            $errors = [];
            $sheetNodes = $workbook->query('/x:workbook/x:sheets/x:sheet');

            foreach ($sheetNodes as $sheetIndex => $sheetNode) {
                if (! $sheetNode instanceof DOMElement) {
                    continue;
                }

                $sheetName = $sheetNode->getAttribute('name');
                $relationshipId = $sheetNode->getAttributeNS(self::REL_NS, 'id');
                $sheetTarget = $workbookRelationships[$relationshipId] ?? null;

                if (! $sheetTarget) {
                    $errors[] = "Worksheet {$sheetName} has no workbook relationship.";

                    continue;
                }

                $sheetPath = $this->resolvePath('xl', $sheetTarget);
                $sheet = $this->xml($zip, $sheetPath);
                $worksheetRows = $this->readWorksheetRows($sheet, $sharedStrings, $sheetName);
                $worksheets[] = $sheetName;
                array_push($rows, ...$worksheetRows);

                $drawingNodes = $sheet->query('/x:worksheet/x:drawing');
                foreach ($drawingNodes as $drawingNode) {
                    if (! $drawingNode instanceof DOMElement) {
                        continue;
                    }

                    $drawingRelationshipId = $drawingNode->getAttributeNS(self::REL_NS, 'id');
                    $sheetDirectory = dirname($sheetPath);
                    $sheetFileName = basename($sheetPath);
                    $sheetRelationshipsPath = $sheetDirectory.'/_rels/'.$sheetFileName.'.rels';
                    $sheetRelationships = $this->relationships($zip, $sheetRelationshipsPath);
                    $drawingTarget = $sheetRelationships[$drawingRelationshipId] ?? null;

                    if (! $drawingTarget) {
                        $errors[] = "Worksheet {$sheetName} has an unresolved drawing relationship.";

                        continue;
                    }

                    $drawingPath = $this->resolvePath($sheetDirectory, $drawingTarget);
                    $drawingRelationshipsPath = dirname($drawingPath).'/_rels/'.basename($drawingPath).'.rels';
                    $drawingRelationships = $this->relationships($zip, $drawingRelationshipsPath);
                    $drawing = $this->xml($zip, $drawingPath);
                    $anchorNodes = $drawing->query('/xdr:wsDr/*');
                    $absoluteAnchors = [];
                    $cellAnchors = [];
                    foreach ($anchorNodes as $anchorNode) {
                        if (! $anchorNode instanceof DOMElement) {
                            continue;
                        }
                        if ($anchorNode->localName === 'absoluteAnchor') {
                            $absoluteAnchors[] = $anchorNode;
                        } else {
                            $cellAnchors[] = $anchorNode;
                        }
                    }
                    // Keep identifiers aligned with the workbook's existing object inventory:
                    // absolute-position pictures are enumerated before cell-anchored pictures.
                    $anchorNodes = [...$absoluteAnchors, ...$cellAnchors];
                    $objectNumber = 0;

                    foreach ($anchorNodes as $anchorNode) {
                        if (! $anchorNode instanceof DOMElement) {
                            continue;
                        }

                        $pictureRelationshipId = $this->pictureRelationshipId($drawing, $anchorNode);
                        if (! $pictureRelationshipId) {
                            continue;
                        }

                        $objectNumber++;
                        $imageTarget = $drawingRelationships[$pictureRelationshipId] ?? null;
                        if (! $imageTarget) {
                            $errors[] = "{$sheetName} image object {$objectNumber} has no embedded media relationship.";

                            continue;
                        }

                        $mediaPath = $this->resolvePath(dirname($drawingPath), $imageTarget);
                        $imageData = $zip->getFromName($mediaPath);
                        if (! is_string($imageData) || $imageData === '') {
                            $errors[] = "{$sheetName} image object {$objectNumber} has empty or unreadable media.";

                            continue;
                        }

                        $imageId = sprintf('table_%d_object_%03d', $sheetIndex + 1, $objectNumber);
                        $anchor = $this->describeAnchor($anchorNode);
                        $imageRow = $this->resolveImageRow($sheetName, $imageId, $anchor, $worksheetRows);

                        $images[] = [
                            'id' => $imageId,
                            'sheet' => $sheetName,
                            'worksheet_index' => $sheetIndex + 1,
                            'media_path' => $mediaPath,
                            'extension' => strtolower(pathinfo($mediaPath, PATHINFO_EXTENSION)),
                            'sha256' => hash('sha256', $imageData),
                            'bytes' => strlen($imageData),
                            'data' => $imageData,
                            'anchor' => $anchor,
                            'excel_row' => $imageRow['excel_row'] ?? null,
                            'flagged_mapping' => $imageRow['flagged'] ?? false,
                            'mapping_note' => $imageRow['note'] ?? null,
                            'is_decoration' => $imageRow['decoration'] ?? false,
                        ];
                    }
                }
            }

            return [
                'worksheets' => $worksheets,
                'rows' => $rows,
                'images' => $images,
                'errors' => $errors,
            ];
        } finally {
            $zip->close();
        }
    }

    /** @return list<string> */
    private function readSharedStrings(ZipArchive $zip): array
    {
        $index = $zip->locateName('xl/sharedStrings.xml');
        if ($index === false) {
            return [];
        }

        $xml = $this->xml($zip, 'xl/sharedStrings.xml');
        $strings = [];
        foreach ($xml->query('/x:sst/x:si') as $item) {
            $text = '';
            foreach ($xml->query('.//x:t', $item) as $textNode) {
                $text .= $textNode->textContent;
            }
            $strings[] = $text;
        }

        return $strings;
    }

    /**
     * @param  list<string>  $sharedStrings
     * @return list<array<string, mixed>>
     */
    private function readWorksheetRows(DOMXPath $sheet, array $sharedStrings, string $sheetName): array
    {
        $rows = [];
        foreach ($sheet->query('/x:worksheet/x:sheetData/x:row') as $rowNode) {
            if (! $rowNode instanceof DOMElement) {
                continue;
            }

            $cells = [];
            foreach ($sheet->query('./x:c', $rowNode) as $cellNode) {
                if (! $cellNode instanceof DOMElement) {
                    continue;
                }
                preg_match('/^([A-Z]+)/', $cellNode->getAttribute('r'), $columnMatch);
                $column = $columnMatch[1] ?? '';
                if ($column !== '') {
                    $cells[$column] = $this->cellValue($sheet, $cellNode, $sharedStrings);
                }
            }

            $excelRow = (int) $rowNode->getAttribute('r');
            $catalogueNumber = $cells['A'] ?? null;
            $reference = (string) ($cells['B'] ?? '');
            $designation = (string) ($cells['D'] ?? '');

            if (! is_numeric($catalogueNumber)) {
                continue;
            }

            $tableNumber = $this->tableNumber($sheetName);
            $rows[] = [
                'sheet' => $sheetName,
                'worksheet_index' => $tableNumber,
                'excel_row' => $excelRow,
                'catalogue_number' => (string) $catalogueNumber,
                'part_number' => $reference,
                'name' => $designation,
                'ref_gdb' => $this->optionalCellText($cells['E'] ?? null),
                'ref_oem' => $this->optionalCellText($cells['F'] ?? null),
                'slug' => $this->sourceRowKey($tableNumber, $excelRow),
            ];
        }

        return $rows;
    }

    /** @param list<string> $sharedStrings */
    private function cellValue(DOMXPath $sheet, DOMElement $cell, array $sharedStrings): mixed
    {
        $type = $cell->getAttribute('t');
        if ($type === 'inlineStr') {
            return $sheet->query('./x:is', $cell)->item(0)?->textContent ?? '';
        }

        $value = $sheet->query('./x:v', $cell)->item(0)?->textContent;
        if ($value === null) {
            return null;
        }

        if ($type === 's') {
            return $sharedStrings[(int) $value] ?? null;
        }

        if ($type === 'b') {
            return $value === '1';
        }

        return $value;
    }

    /** @param array<string, mixed> $anchor */
    private function resolveImageRow(string $sheet, string $imageId, array $anchor, array $worksheetRows): array
    {
        if (($anchor['type'] ?? '') === 'absoluteAnchor') {
            if ($sheet === 'Table 5' && $imageId === 'table_5_object_001') {
                return [
                    'excel_row' => 17,
                    'flagged' => true,
                    'note' => 'Approved positional mapping: AbsoluteAnchor center falls on row 17 within merged SCHEMA range C16:C17.',
                ];
            }

            return [];
        }

        $row = ($anchor['from_row'] ?? null) + 1;
        $column = $anchor['from_column'] ?? null;

        if ($sheet === 'Table 1' && $imageId === 'table_1_object_102') {
            return ['decoration' => true, 'note' => 'Worksheet heading/logo, not a product SCHEMA image.'];
        }

        if ($column !== 3) {
            return [];
        }

        foreach ($worksheetRows as $productRow) {
            if ($productRow['excel_row'] === $row) {
                return ['excel_row' => $row];
            }
        }

        return [];
    }

    private function describeAnchor(DOMElement $anchor): array
    {
        $xpath = new DOMXPath($anchor->ownerDocument);
        $xpath->registerNamespace('xdr', self::DRAWING_NS);
        $type = $anchor->localName;
        $description = ['type' => $type];

        if (in_array($type, ['oneCellAnchor', 'twoCellAnchor'], true)) {
            $from = $xpath->query('./xdr:from', $anchor)->item(0);
            $to = $xpath->query('./xdr:to', $anchor)->item(0);
            $description['from_row'] = $this->anchorCoordinate($xpath, $from, 'row');
            $description['from_column'] = $this->anchorCoordinate($xpath, $from, 'col') + 1;
            $description['from_column_offset'] = $this->anchorCoordinate($xpath, $from, 'colOff');
            $description['from_row_offset'] = $this->anchorCoordinate($xpath, $from, 'rowOff');

            if ($to) {
                $description['to_row'] = $this->anchorCoordinate($xpath, $to, 'row');
                $description['to_column'] = $this->anchorCoordinate($xpath, $to, 'col') + 1;
                $description['to_column_offset'] = $this->anchorCoordinate($xpath, $to, 'colOff');
                $description['to_row_offset'] = $this->anchorCoordinate($xpath, $to, 'rowOff');
            }

            $extent = $xpath->query('./xdr:ext', $anchor)->item(0);
            if ($extent instanceof DOMElement) {
                $description['width_emu'] = (int) $extent->getAttribute('cx');
                $description['height_emu'] = (int) $extent->getAttribute('cy');
            }
        } elseif ($type === 'absoluteAnchor') {
            $position = $xpath->query('./xdr:pos', $anchor)->item(0);
            $extent = $xpath->query('./xdr:ext', $anchor)->item(0);
            if ($position instanceof DOMElement) {
                $description['x_emu'] = (int) $position->getAttribute('x');
                $description['y_emu'] = (int) $position->getAttribute('y');
            }
            if ($extent instanceof DOMElement) {
                $description['width_emu'] = (int) $extent->getAttribute('cx');
                $description['height_emu'] = (int) $extent->getAttribute('cy');
            }
        }

        return $description;
    }

    private function anchorCoordinate(DOMXPath $xpath, ?DOMNode $anchor, string $coordinate): int
    {
        if (! $anchor) {
            return 0;
        }

        return (int) ($xpath->query('./xdr:'.$coordinate, $anchor)->item(0)?->textContent ?? 0);
    }

    private function pictureRelationshipId(DOMXPath $drawing, DOMElement $anchor): ?string
    {
        $picture = $drawing->query('.//xdr:pic/xdr:blipFill/a:blip', $anchor)->item(0);
        if (! $picture instanceof DOMElement) {
            return null;
        }

        return $picture->getAttributeNS(self::REL_NS, 'embed') ?: null;
    }

    /** @return array<string, string> */
    private function relationships(ZipArchive $zip, string $path): array
    {
        $index = $zip->locateName($path);
        if ($index === false) {
            return [];
        }

        $document = new DOMDocument;
        if (! $document->loadXML((string) $zip->getFromName($path), LIBXML_NONET | LIBXML_NOBLANKS)) {
            throw new RuntimeException("Could not parse workbook relationships: {$path}");
        }

        $xpath = new DOMXPath($document);
        $xpath->registerNamespace('rel', self::PACKAGE_REL_NS);
        $relationships = [];
        foreach ($xpath->query('/rel:Relationships/rel:Relationship') as $relationship) {
            if (! $relationship instanceof DOMElement || $relationship->getAttribute('TargetMode') === 'External') {
                continue;
            }
            $relationships[$relationship->getAttribute('Id')] = $relationship->getAttribute('Target');
        }

        return $relationships;
    }

    private function xml(ZipArchive $zip, string $path): DOMXPath
    {
        $contents = $zip->getFromName($path);
        if (! is_string($contents)) {
            throw new RuntimeException("Workbook is missing required XML part: {$path}");
        }

        $document = new DOMDocument;
        if (! $document->loadXML($contents, LIBXML_NONET | LIBXML_NOBLANKS)) {
            throw new RuntimeException("Could not parse workbook XML part: {$path}");
        }

        $xpath = new DOMXPath($document);
        $xpath->registerNamespace('x', self::MAIN_NS);
        $xpath->registerNamespace('r', self::REL_NS);
        $xpath->registerNamespace('xdr', self::DRAWING_NS);
        $xpath->registerNamespace('a', self::DRAWING_MAIN_NS);

        return $xpath;
    }

    private function resolvePath(string $baseDirectory, string $target): string
    {
        $parts = str_starts_with($target, '/')
            ? []
            : explode('/', $baseDirectory);

        foreach (explode('/', ltrim($target, '/')) as $part) {
            if ($part === '' || $part === '.') {
                continue;
            }
            if ($part === '..') {
                array_pop($parts);

                continue;
            }
            $parts[] = $part;
        }

        return implode('/', $parts);
    }

    private function optionalCellText(mixed $value): ?string
    {
        if ($value === null) {
            return null;
        }

        $text = (string) $value;

        return trim($text) === '' ? null : $text;
    }

    private function tableNumber(string $sheetName): int
    {
        if (! preg_match('/^Table\s+(\d+)$/i', $sheetName, $matches)) {
            throw new RuntimeException("Unexpected OMTECHT worksheet name: {$sheetName}");
        }

        return (int) $matches[1];
    }

    private function sourceRowKey(int $tableNumber, int $excelRow): string
    {
        return sprintf('omtecht-catalogue-leger-table-%d-row-%03d', $tableNumber, $excelRow);
    }
}
