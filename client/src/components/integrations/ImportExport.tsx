
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { Download, Upload, FileSpreadsheet } from "lucide-react";

export const ImportExport = () => {
  const { toast } = useToast();
  const [importType, setImportType] = useState("borrowers");
  const [exportType, setExportType] = useState("borrowers");
  const [importFormat, setImportFormat] = useState("excel");

  const handleImport = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const formData = new FormData();
    formData.append('file', file);
    formData.append('type', importType);
    formData.append('format', importFormat);

    try {
      const response = await fetch('/api/import', {
        method: 'POST',
        body: formData
      });
      
      if (!response.ok) throw new Error('Import failed');
      
      toast({
        title: "Import Successful",
        description: "Data has been imported successfully",
      });
    } catch (error) {
      toast({
        variant: "destructive",
        title: "Import Failed",
        description: "Failed to import data. Please check the file format.",
      });
    }
  };

  const handleExport = async () => {
    try {
      const response = await fetch(`/api/export?type=${exportType}&format=excel`, {
        method: 'GET',
      });
      
      if (!response.ok) throw new Error('Export failed');
      
      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `${exportType}-export-${new Date().toISOString().split('T')[0]}.xlsx`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      
      toast({
        title: "Export Successful",
        description: "Data has been exported successfully",
      });
    } catch (error) {
      toast({
        variant: "destructive",
        title: "Export Failed",
        description: "Failed to export data",
      });
    }
  };

  return (
    <div className="grid gap-4 md:grid-cols-2">
      <Card>
        <CardHeader>
          <CardTitle>Import Data</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <Select value={importType} onValueChange={setImportType}>
            <SelectTrigger>
              <SelectValue placeholder="Select import type" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="borrowers">Borrowers</SelectItem>
              <SelectItem value="loans">Loans</SelectItem>
              <SelectItem value="warehouse_receipts">Warehouse Receipts</SelectItem>
              <SelectItem value="transactions">Transactions</SelectItem>
            </SelectContent>
          </Select>
          
          <Select value={importFormat} onValueChange={setImportFormat}>
            <SelectTrigger>
              <SelectValue placeholder="Select format" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="excel">Excel (XLSX)</SelectItem>
              <SelectItem value="csv">CSV</SelectItem>
            </SelectContent>
          </Select>

          <div className="flex items-center gap-2">
            <Input
              type="file"
              accept=".xlsx,.xls,.csv"
              onChange={handleImport}
              className="hidden"
              id="file-upload"
            />
            <Button asChild className="w-full">
              <label htmlFor="file-upload" className="cursor-pointer">
                <Upload className="mr-2 h-4 w-4" />
                Import File
              </label>
            </Button>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Export Data</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <Select value={exportType} onValueChange={setExportType}>
            <SelectTrigger>
              <SelectValue placeholder="Select export type" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="borrowers">Borrowers List</SelectItem>
              <SelectItem value="loans">Loan Portfolio</SelectItem>
              <SelectItem value="warehouse_receipts">Warehouse Receipts</SelectItem>
              <SelectItem value="transactions">Transaction History</SelectItem>
              <SelectItem value="collection">Collection Report</SelectItem>
              <SelectItem value="overdue">Overdue Report</SelectItem>
              <SelectItem value="daily_position">Daily Position</SelectItem>
              <SelectItem value="trial_balance">Trial Balance</SelectItem>
              <SelectItem value="pl_statement">P&L Statement</SelectItem>
            </SelectContent>
          </Select>

          <Button onClick={handleExport} className="w-full">
            <Download className="mr-2 h-4 w-4" />
            Export Report
          </Button>
        </CardContent>
      </Card>
    </div>
  );
};
