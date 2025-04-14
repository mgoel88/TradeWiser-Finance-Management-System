
import MainLayout from "@/components/layout/main-layout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ImportExport } from "@/components/integrations/ImportExport";
import { useState } from "react";
import { DatePicker } from "@/components/ui/date-picker";
import { Button } from "@/components/ui/button";
import { Download, FileSpreadsheet, Printer } from "lucide-react";

export default function AccountingReports() {
  const [startDate, setStartDate] = useState<Date>();
  const [endDate, setEndDate] = useState<Date>();

  return (
    <MainLayout>
      <div className="container mx-auto py-6">
        <div className="mb-6">
          <h1 className="text-3xl font-bold">Accounting & Reports</h1>
          <p className="text-muted-foreground">
            Manage financial reports and accounting data
          </p>
        </div>

        <Tabs defaultValue="reports">
          <TabsList>
            <TabsTrigger value="reports">Financial Reports</TabsTrigger>
            <TabsTrigger value="import-export">Data Import/Export</TabsTrigger>
          </TabsList>

          <TabsContent value="reports">
            <div className="grid gap-4">
              <Card>
                <CardHeader>
                  <CardTitle>Report Parameters</CardTitle>
                </CardHeader>
                <CardContent className="flex gap-4">
                  <DatePicker 
                    placeholder="Start Date"
                    value={startDate}
                    onChange={setStartDate}
                  />
                  <DatePicker 
                    placeholder="End Date"
                    value={endDate}
                    onChange={setEndDate}
                  />
                  <Button>Generate Reports</Button>
                </CardContent>
              </Card>

              <div className="grid gap-4 md:grid-cols-2">
                <Card>
                  <CardHeader>
                    <CardTitle>Daily Position Report</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-2">
                    <div className="flex justify-between items-center">
                      <span>Last Generated: Today, 9:00 AM</span>
                      <div className="space-x-2">
                        <Button size="sm" variant="outline">
                          <FileSpreadsheet className="h-4 w-4 mr-1" />
                          Excel
                        </Button>
                        <Button size="sm" variant="outline">
                          <Printer className="h-4 w-4 mr-1" />
                          Print
                        </Button>
                      </div>
                    </div>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader>
                    <CardTitle>Trial Balance</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-2">
                    <div className="flex justify-between items-center">
                      <span>Last Generated: Today, 9:00 AM</span>
                      <div className="space-x-2">
                        <Button size="sm" variant="outline">
                          <FileSpreadsheet className="h-4 w-4 mr-1" />
                          Excel
                        </Button>
                        <Button size="sm" variant="outline">
                          <Printer className="h-4 w-4 mr-1" />
                          Print
                        </Button>
                      </div>
                    </div>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader>
                    <CardTitle>P&L Statement</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-2">
                    <div className="flex justify-between items-center">
                      <span>Last Generated: Today, 9:00 AM</span>
                      <div className="space-x-2">
                        <Button size="sm" variant="outline">
                          <FileSpreadsheet className="h-4 w-4 mr-1" />
                          Excel
                        </Button>
                        <Button size="sm" variant="outline">
                          <Printer className="h-4 w-4 mr-1" />
                          Print
                        </Button>
                      </div>
                    </div>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader>
                    <CardTitle>Balance Sheet</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-2">
                    <div className="flex justify-between items-center">
                      <span>Last Generated: Today, 9:00 AM</span>
                      <div className="space-x-2">
                        <Button size="sm" variant="outline">
                          <FileSpreadsheet className="h-4 w-4 mr-1" />
                          Excel
                        </Button>
                        <Button size="sm" variant="outline">
                          <Printer className="h-4 w-4 mr-1" />
                          Print
                        </Button>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </div>
            </div>
          </TabsContent>

          <TabsContent value="import-export">
            <ImportExport />
          </TabsContent>
        </Tabs>
      </div>
    </MainLayout>
  );
}
