
import { useState } from 'react';
import { useQuery, useMutation } from '@tanstack/react-query';
import MainLayout from '@/components/layout/main-layout';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Switch } from '@/components/ui/switch';
import { useToast } from '@/hooks/use-toast';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

const LendingConfiguration = () => {
  const { toast } = useToast();
  const [activeTab, setActiveTab] = useState('interest-rates');

  // Interest Rate Configuration
  const interestRateConfig = {
    baseRate: 12.5,
    riskPremiums: {
      creditScore: {
        excellent: -2,
        good: 0,
        fair: 2,
        poor: 4
      },
      collateralType: {
        warehouse_receipt: 0,
        property: 1,
        machinery: 2
      }
    },
    processingFee: 1.5,
    prepaymentPenalty: 2
  };

  // LTV Ratio Configuration
  const ltvConfig = {
    maxLTV: {
      wheat: 75,
      rice: 70,
      cotton: 65,
      soybean: 70
    },
    bufferMargin: 5,
    marginCallThreshold: 85
  };

  // Credit Policy Rules
  const creditPolicyRules = {
    minCreditScore: 600,
    maxDSCR: 1.5,
    minBusinessVintage: 2,
    maxLeverageRatio: 3,
    industryExposureLimits: {
      agriculture: 40,
      manufacturing: 30,
      trading: 30
    }
  };

  // Terms & Conditions Configuration
  const [termsConfig, setTermsConfig] = useState({
    version: "2.0",
    effectiveDate: "2024-01-01",
    content: `1. Loan Purpose and Utilization
- Loans shall be used strictly for business purposes
- Misutilization will result in immediate recall

2. Interest and Charges
- Interest calculated on daily reducing balance
- Penal interest of 2% for delayed payments
- Processing fee non-refundable

3. Security and Collateral
- First charge on warehouse receipts
- Personal guarantee of promoters
- NACH/Auto-debit mandate

4. Repayment Terms
- Monthly interest servicing
- Principal bullet payment
- Prepayment charges applicable

5. Default and Consequences
- 90+ DPD classified as NPA
- Right to recall loan
- Credit rating impact

6. Representations and Warranties
- Business conducted legally
- All information provided is accurate
- No material adverse change`
  });

  const handleSaveTerms = () => {
    toast({
      title: "Terms & Conditions Updated",
      description: "New version will be effective from the specified date."
    });
  };

  const handleSaveInterestRates = () => {
    toast({
      title: "Interest Rate Configuration Saved",
      description: "New rates will apply to future loans."
    });
  };

  const handleSaveLTVRules = () => {
    toast({
      title: "LTV Rules Updated",
      description: "New LTV ratios will apply to future valuations."
    });
  };

  const handleSaveCreditPolicy = () => {
    toast({
      title: "Credit Policy Updated",
      description: "New rules will apply to future loan applications."
    });
  };

  return (
    <MainLayout title="Lending Configuration">
      <Card>
        <CardHeader>
          <CardTitle>Lending Configuration</CardTitle>
          <CardDescription>
            Configure lending parameters, rules, and terms & conditions
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Tabs value={activeTab} onValueChange={setActiveTab}>
            <TabsList className="grid w-full grid-cols-4">
              <TabsTrigger value="interest-rates">Interest Rates</TabsTrigger>
              <TabsTrigger value="ltv-rules">LTV Rules</TabsTrigger>
              <TabsTrigger value="credit-policy">Credit Policy</TabsTrigger>
              <TabsTrigger value="terms">Terms & Conditions</TabsTrigger>
            </TabsList>

            {/* Interest Rates Tab */}
            <TabsContent value="interest-rates">
              <Card>
                <CardHeader>
                  <CardTitle>Interest Rate Configuration</CardTitle>
                </CardHeader>
                <CardContent className="space-y-6">
                  <div className="grid grid-cols-2 gap-6">
                    <div className="space-y-2">
                      <Label>Base Interest Rate (%)</Label>
                      <Input type="number" value={interestRateConfig.baseRate} />
                    </div>
                    <div className="space-y-2">
                      <Label>Processing Fee (%)</Label>
                      <Input type="number" value={interestRateConfig.processingFee} />
                    </div>
                  </div>

                  <div>
                    <Label>Risk Premium Matrix</Label>
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead>Credit Score Range</TableHead>
                          <TableHead>Premium (%)</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {Object.entries(interestRateConfig.riskPremiums.creditScore).map(([range, premium]) => (
                          <TableRow key={range}>
                            <TableCell className="capitalize">{range}</TableCell>
                            <TableCell>{premium}</TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  </div>
                </CardContent>
                <CardFooter>
                  <Button onClick={handleSaveInterestRates}>Save Changes</Button>
                </CardFooter>
              </Card>
            </TabsContent>

            {/* LTV Rules Tab */}
            <TabsContent value="ltv-rules">
              <Card>
                <CardHeader>
                  <CardTitle>LTV Ratio Configuration</CardTitle>
                </CardHeader>
                <CardContent className="space-y-6">
                  <div>
                    <Label>Commodity-wise Maximum LTV (%)</Label>
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead>Commodity</TableHead>
                          <TableHead>Max LTV (%)</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {Object.entries(ltvConfig.maxLTV).map(([commodity, ltv]) => (
                          <TableRow key={commodity}>
                            <TableCell className="capitalize">{commodity}</TableCell>
                            <TableCell>{ltv}</TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  </div>

                  <div className="grid grid-cols-2 gap-6">
                    <div className="space-y-2">
                      <Label>Buffer Margin (%)</Label>
                      <Input type="number" value={ltvConfig.bufferMargin} />
                    </div>
                    <div className="space-y-2">
                      <Label>Margin Call Threshold (%)</Label>
                      <Input type="number" value={ltvConfig.marginCallThreshold} />
                    </div>
                  </div>
                </CardContent>
                <CardFooter>
                  <Button onClick={handleSaveLTVRules}>Save Changes</Button>
                </CardFooter>
              </Card>
            </TabsContent>

            {/* Credit Policy Tab */}
            <TabsContent value="credit-policy">
              <Card>
                <CardHeader>
                  <CardTitle>Credit Policy Rules</CardTitle>
                </CardHeader>
                <CardContent className="space-y-6">
                  <div className="grid grid-cols-2 gap-6">
                    <div className="space-y-2">
                      <Label>Minimum Credit Score</Label>
                      <Input type="number" value={creditPolicyRules.minCreditScore} />
                    </div>
                    <div className="space-y-2">
                      <Label>Maximum DSCR</Label>
                      <Input type="number" value={creditPolicyRules.maxDSCR} />
                    </div>
                    <div className="space-y-2">
                      <Label>Minimum Business Vintage (Years)</Label>
                      <Input type="number" value={creditPolicyRules.minBusinessVintage} />
                    </div>
                    <div className="space-y-2">
                      <Label>Maximum Leverage Ratio</Label>
                      <Input type="number" value={creditPolicyRules.maxLeverageRatio} />
                    </div>
                  </div>

                  <div>
                    <Label>Industry Exposure Limits (%)</Label>
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead>Industry</TableHead>
                          <TableHead>Maximum Exposure (%)</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {Object.entries(creditPolicyRules.industryExposureLimits).map(([industry, limit]) => (
                          <TableRow key={industry}>
                            <TableCell className="capitalize">{industry}</TableCell>
                            <TableCell>{limit}</TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  </div>
                </CardContent>
                <CardFooter>
                  <Button onClick={handleSaveCreditPolicy}>Save Changes</Button>
                </CardFooter>
              </Card>
            </TabsContent>

            {/* Terms & Conditions Tab */}
            <TabsContent value="terms">
              <Card>
                <CardHeader>
                  <CardTitle>Terms & Conditions</CardTitle>
                </CardHeader>
                <CardContent className="space-y-6">
                  <div className="grid grid-cols-2 gap-6">
                    <div className="space-y-2">
                      <Label>Version</Label>
                      <Input 
                        value={termsConfig.version}
                        onChange={(e) => setTermsConfig(prev => ({
                          ...prev,
                          version: e.target.value
                        }))}
                      />
                    </div>
                    <div className="space-y-2">
                      <Label>Effective Date</Label>
                      <Input 
                        type="date"
                        value={termsConfig.effectiveDate}
                        onChange={(e) => setTermsConfig(prev => ({
                          ...prev,
                          effectiveDate: e.target.value
                        }))}
                      />
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label>Terms & Conditions Content</Label>
                    <Textarea 
                      className="min-h-[400px] font-mono"
                      value={termsConfig.content}
                      onChange={(e) => setTermsConfig(prev => ({
                        ...prev,
                        content: e.target.value
                      }))}
                    />
                  </div>
                </CardContent>
                <CardFooter>
                  <Button onClick={handleSaveTerms}>Save Changes</Button>
                </CardFooter>
              </Card>
            </TabsContent>
          </Tabs>
        </CardContent>
      </Card>
    </MainLayout>
  );
};

export default LendingConfiguration;
