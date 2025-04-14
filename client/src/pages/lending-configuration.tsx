
import { useState } from 'react';
import MainLayout from '@/components/layout/main-layout';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Form, FormField, FormItem, FormLabel, FormControl } from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { useToast } from '@/hooks/use-toast';

export default function LendingConfiguration() {
  const { toast } = useToast();
  const [activeTab, setActiveTab] = useState('interest-rates');

  // Example interest rate configuration
  const interestRateConfig = {
    baseRate: 12.0,
    riskPremiums: {
      creditScore: {
        excellent: -2,
        good: 0,
        fair: 2,
        poor: 4
      },
      collateralQuality: {
        gradeA: -1,
        gradeB: 0,
        gradeC: 1
      },
      tenureMonths: {
        "0-3": 0,
        "3-6": 0.5,
        "6-12": 1
      }
    },
    processingFee: 1.0,
    prepaymentPenalty: 2.0
  };

  return (
    <MainLayout title="Lending Configuration">
      <Card>
        <CardHeader>
          <CardTitle>Configure Lending Parameters</CardTitle>
        </CardHeader>
        <CardContent>
          <Tabs value={activeTab} onValueChange={setActiveTab}>
            <TabsList>
              <TabsTrigger value="interest-rates">Interest Rates</TabsTrigger>
              <TabsTrigger value="ltv-ratios">LTV Ratios</TabsTrigger>
              <TabsTrigger value="terms">Terms & Conditions</TabsTrigger>
            </TabsList>

            <TabsContent value="interest-rates">
              <div className="space-y-4">
                <FormField
                  name="baseRate"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Base Interest Rate (%)</FormLabel>
                      <FormControl>
                        <Input type="number" step="0.1" {...field} />
                      </FormControl>
                    </FormItem>
                  )}
                />
                
                <div className="space-y-2">
                  <h3 className="text-lg font-semibold">Risk Premium Matrix</h3>
                  {/* Add dynamic risk premium configuration */}
                </div>

                <div className="space-y-2">
                  <h3 className="text-lg font-semibold">Fees & Charges</h3>
                  <FormField
                    name="processingFee"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Processing Fee (%)</FormLabel>
                        <FormControl>
                          <Input type="number" step="0.1" {...field} />
                        </FormControl>
                      </FormItem>
                    )}
                  />
                </div>
              </div>
            </TabsContent>

            <TabsContent value="ltv-ratios">
              <div className="space-y-4">
                <h3 className="text-lg font-semibold">Commodity-wise LTV Limits</h3>
                {/* Add commodity LTV configuration */}
              </div>
            </TabsContent>

            <TabsContent value="terms">
              <div className="space-y-4">
                <h3 className="text-lg font-semibold">Terms & Conditions Management</h3>
                {/* Add T&C version management */}
              </div>
            </TabsContent>
          </Tabs>
        </CardContent>
      </Card>
    </MainLayout>
  );
}
