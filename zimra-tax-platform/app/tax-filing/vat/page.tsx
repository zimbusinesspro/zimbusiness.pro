'use client';

import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Navbar from '@/components/dashboard/Navbar';
import Card from '@/components/ui/Card';
import Input from '@/components/ui/Input';
import Button from '@/components/ui/Button';
import { calculateVAT, calculateNetVAT } from '@/lib/tax/calculators';
import { VAT_RATE } from '@/lib/tax/rates';

export default function VATFilingPage() {
  const router = useRouter();
  const [user, setUser] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);

  const [formData, setFormData] = useState({
    period: '',
    standardRatedSupplies: '',
    zeroRatedSupplies: '',
    exemptSupplies: '',
    inputVAT: '',
  });

  useEffect(() => {
    const token = localStorage.getItem('token');
    const userData = localStorage.getItem('user');

    if (!token || !userData) {
      router.push('/login');
      return;
    }

    setUser(JSON.parse(userData));
    
    const currentDate = new Date();
    const period = `${currentDate.getFullYear()}-${String(currentDate.getMonth() + 1).padStart(2, '0')}`;
    setFormData(prev => ({ ...prev, period }));
  }, [router]);

  const calculateTotals = () => {
    const standardRatedSupplies = parseFloat(formData.standardRatedSupplies || '0');
    const zeroRatedSupplies = parseFloat(formData.zeroRatedSupplies || '0');
    const exemptSupplies = parseFloat(formData.exemptSupplies || '0');
    const inputVAT = parseFloat(formData.inputVAT || '0');

    const outputVAT = calculateVAT(standardRatedSupplies, false).vat;
    const totalSupplies = standardRatedSupplies + zeroRatedSupplies + exemptSupplies;
    const netVATResult = calculateNetVAT(outputVAT, inputVAT);

    return {
      standardRatedSupplies,
      zeroRatedSupplies,
      exemptSupplies,
      totalSupplies,
      outputVAT,
      inputVAT,
      ...netVATResult,
    };
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      const token = localStorage.getItem('token');
      const totals = calculateTotals();

      const response = await fetch('/api/tax-returns', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
        },
        body: JSON.stringify({
          type: 'vat',
          taxYear: new Date().getFullYear(),
          data: {
            ...formData,
            ...totals,
          },
        }),
      });

      if (!response.ok) {
        throw new Error('Failed to submit VAT return');
      }

      setSuccess(true);
      setTimeout(() => {
        router.push('/dashboard');
      }, 2000);
    } catch (error) {
      console.error('Submission error:', error);
      alert('Failed to submit VAT return. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  if (!user) {
    return null;
  }

  const totals = calculateTotals();

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar user={user} />

      <main className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900">VAT Return</h1>
          <p className="text-gray-600 mt-2">Submit your Value Added Tax return at {VAT_RATE}%</p>
        </div>

        {success && (
          <div className="mb-6 bg-green-50 border border-green-200 text-green-800 px-6 py-4 rounded-lg">
            ✓ VAT return submitted successfully! Redirecting to dashboard...
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-6">
          <Card title="Return Period">
            <Input
              label="Period (YYYY-MM)"
              type="month"
              value={formData.period}
              onChange={(e) => setFormData({ ...formData, period: e.target.value })}
              required
            />
          </Card>

          <Card title="Output VAT" subtitle="VAT on your sales">
            <div className="space-y-4">
              <Input
                label="Standard Rated Supplies (USD)"
                type="number"
                placeholder="0.00"
                value={formData.standardRatedSupplies}
                onChange={(e) => setFormData({ ...formData, standardRatedSupplies: e.target.value })}
                required
              />
              <Input
                label="Zero Rated Supplies (USD)"
                type="number"
                placeholder="0.00"
                value={formData.zeroRatedSupplies}
                onChange={(e) => setFormData({ ...formData, zeroRatedSupplies: e.target.value })}
              />
              <Input
                label="Exempt Supplies (USD)"
                type="number"
                placeholder="0.00"
                value={formData.exemptSupplies}
                onChange={(e) => setFormData({ ...formData, exemptSupplies: e.target.value })}
              />
              <div className="p-4 bg-blue-50 rounded-lg">
                <div className="flex justify-between items-center mb-2">
                  <span className="text-sm font-medium text-gray-700">Total Supplies</span>
                  <span className="text-lg font-bold text-gray-900">${totals.totalSupplies.toLocaleString()}</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-sm font-medium text-gray-700">Output VAT ({VAT_RATE}%)</span>
                  <span className="text-2xl font-bold text-blue-600">${totals.outputVAT.toLocaleString()}</span>
                </div>
              </div>
            </div>
          </Card>

          <Card title="Input VAT" subtitle="VAT on your purchases">
            <div className="space-y-4">
              <Input
                label="Input VAT (USD)"
                type="number"
                placeholder="0.00"
                value={formData.inputVAT}
                onChange={(e) => setFormData({ ...formData, inputVAT: e.target.value })}
                required
              />
              <div className="p-3 bg-gray-50 rounded-lg">
                <p className="text-sm text-gray-600">
                  Enter the total VAT you paid on business purchases and expenses during this period.
                </p>
              </div>
            </div>
          </Card>

          <Card title="VAT Summary" subtitle="Your VAT position">
            <div className="space-y-4">
              <div className="flex justify-between items-center py-3 border-b border-gray-200">
                <span className="text-gray-700 font-medium">Output VAT (Sales)</span>
                <span className="text-xl font-bold text-gray-900">${totals.outputVAT.toLocaleString()}</span>
              </div>
              <div className="flex justify-between items-center py-3 border-b border-gray-200">
                <span className="text-gray-700 font-medium">Input VAT (Purchases)</span>
                <span className="text-xl font-bold text-gray-900">-${totals.inputVAT.toLocaleString()}</span>
              </div>
              <div className={`flex justify-between items-center py-4 rounded-lg px-4 ${
                totals.status === 'payable' ? 'bg-red-50' : 'bg-green-50'
              }`}>
                <span className="text-gray-900 font-bold text-lg">
                  {totals.status === 'payable' ? 'VAT Payable to ZIMRA' : 'VAT Refund from ZIMRA'}
                </span>
                <span className={`text-3xl font-bold ${
                  totals.status === 'payable' ? 'text-red-600' : 'text-green-600'
                }`}>
                  ${totals.netVAT.toLocaleString()}
                </span>
              </div>
            </div>
          </Card>

          <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
            <h4 className="font-semibold text-yellow-900 mb-2">⚠️ Important Reminder</h4>
            <p className="text-sm text-yellow-800">
              VAT returns must be submitted by the 25th of the month following the tax period. 
              Late submissions may incur penalties.
            </p>
          </div>

          <div className="flex space-x-4">
            <Button type="submit" disabled={loading} className="flex-1">
              {loading ? 'Submitting...' : 'Submit VAT Return'}
            </Button>
            <Button type="button" variant="outline" onClick={() => router.push('/dashboard')}>
              Cancel
            </Button>
          </div>
        </form>
      </main>
    </div>
  );
}
