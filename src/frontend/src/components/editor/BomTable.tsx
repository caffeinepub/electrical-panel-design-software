import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow, TableFooter } from '@/components/ui/table';
import { Package } from 'lucide-react';
import { useGetMaterialList } from '../../hooks/useQueries';
import { getComponentLabel } from '../../lib/componentCatalog';

interface BomTableProps {
  projectId: number;
}

export default function BomTable({ projectId }: BomTableProps) {
  const { data: materialList = [], isLoading } = useGetMaterialList(projectId);

  const totalCost = materialList.reduce((sum, item) => sum + Number(item.totalCost), 0);

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Package className="h-5 w-5" />
          Bill of Materials
        </CardTitle>
      </CardHeader>
      <CardContent>
        {isLoading ? (
          <div className="text-center py-8">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto" />
          </div>
        ) : materialList.length === 0 ? (
          <div className="text-center py-8">
            <p className="text-muted-foreground">No components added yet</p>
          </div>
        ) : (
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Component</TableHead>
                <TableHead className="text-right">Quantity</TableHead>
                <TableHead className="text-right">Unit Cost</TableHead>
                <TableHead className="text-right">Total Cost</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {materialList.map((item, idx) => (
                <TableRow key={idx}>
                  <TableCell className="font-medium">{getComponentLabel(item.component)}</TableCell>
                  <TableCell className="text-right">{item.quantity}</TableCell>
                  <TableCell className="text-right">${(Number(item.unitCost) / 100).toFixed(2)}</TableCell>
                  <TableCell className="text-right">${(Number(item.totalCost) / 100).toFixed(2)}</TableCell>
                </TableRow>
              ))}
            </TableBody>
            <TableFooter>
              <TableRow>
                <TableCell colSpan={3} className="font-bold">Total</TableCell>
                <TableCell className="text-right font-bold">${(totalCost / 100).toFixed(2)}</TableCell>
              </TableRow>
            </TableFooter>
          </Table>
        )}
      </CardContent>
    </Card>
  );
}
