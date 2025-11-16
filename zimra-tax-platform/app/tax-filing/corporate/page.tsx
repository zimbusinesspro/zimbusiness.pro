'use client';

import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Navbar from '@/components/dashboard/Navbar';
import Card from '@/components/ui/Card';
import Input from '@/components/ui/Input';
import Button from '@/components/ui/Button';
import { calculateCorporateTax } from '@/lib/tax/calculators';

export default function CorporateTaxFilingPage() {
  const router = useRouter();
  const [user, setUser] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);

  const [formData, setFormData] = useState({
    taxYear: new Date().getFullYear(),
    companyName: '',
    registrationNumber: '',
    grossIncome: '',
    operatingExpenses: '',
    capitalAllowances: '',
    taxPaid: '',
  });

  useEffect(() => {
    const token = localStorage.getItem('token');
    const userData = localStorage.getItem('user');

    if (!token || !userData) {
      router.push('/login');
      return;
    }

    const parsedUser = JSON.parse(userData);
    setUser(parsedUser);
    
    if (parsedUser.role === 'corporate') {
      setFormData(prev => ({
        ...prev,
        companyName: parsedUser.companyName || '',
        registrationNumber: parsedUser.registrationNumber || '',
      }));
    }
  }, [router]);

  const calculateTotals = () => {
    const grossIncome = parseFloat(formData.grossIncome || '0');
    const operatingExpenses = parseFloat(formData.operatingExpenses || '0');
    const capitalAllowances = parseFloat(formData.capitalAllowances || '0');
    const taxableIncome = Math.max(0, grossIncome - operatingExpenses - capitalAllowances);
    const taxPayable = calculateCorporateTax(taxableIncome);
    const taxPaid = parseFloat(formData.taxPaid || '0');
    const balance = taxPayable - taxPaid;

    return {
      grossIncome,
      operatingExpenses,
      capitalAllowances,
      taxableIncome,
      taxPayable,
      taxPaid,
      balance,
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
          type: 'corporate',
          taxYear: formData.taxYear,
          data: {
            ...formData,
            ...totals,
          },
        }),
      });

      if (!response.ok) {
        throw new Error('Failed to submit tax return');
      }

      setSuccess(true);
      setTimeout(() => {
        router.push('/dashboard');
      }, 2000);
    } catch (error) {
      console.error('Submission error:', error);
      alert('Failed to submit tax return. Please try again.');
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
          <h1 className="text-3xl font-bold text-gray-900">Corporate Tax Return (IT14)</h1>
          <p className="text-gray-600 mt-2">Complete your corporate tax return for ZIMRA</p>
        </div>

        {success && (
          <div className="mb-6 bg-green-50 border border-green-200 text-green-800 px-6 py-4 rounded-lg">
            ✓ Corporate tax return submitted successfully! Redirecting to dashboard...
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-6">
          <Card title="Company Information">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <Input
                label="Tax Year"
                type="number"
                value={formData.taxYear}
                onChange={(e) => setFormData({ ...formData, taxYear: parseInt(e.target.value) })}
                required
              />
              <Input
                label="Company Name"
                type="text"
                value={formData.companyName}
                onChange={(e) => setFormData({ ...formData, companyName: e.target.value })}
                required
              />
              <Input
                label="Registration Number"
                type="text"
                value={formData.registrationNumber}
                onChange={(e) => setFormData({ ...formData, registrationNumber: e.target.value })}
                required
              />
            </div>
          </Card>

          <Card title="Financial Information" subtitle="Enter your company's financial data">
            <div className="space-y-4">
              <Input
                label="Gross Income (USD)"
                type="number"
                placeholder="0.00"
                value={formData.grossIncome}
                onChange={(e) => setFormData({ ...formData, grossIncome: e.target.value })}
                required
              />
              <Input
                label="Operating Expenses (USD)"
                type="number"
                placeholder="0.00"
                value={formData.operatingExpenses}
                onChange={(e) => setFormData({ ...formData, operatingExpenses: e.target.value })}
                required
              />
              <Input
                label="Capital Allowances (USD)"
                type="number"
                placeholder="0.00"
                value={formData.capitalAllowances}
                onChange={(e) => setFormData({ ...formData, capitalAllowances: e.target.value })}
              />
              <Input
                label="Tax Already Paid (USD)"
                type="number"
                placeholder="0.00"
                value={formData.taxPaid}
                onChange={(e) => setFormData({ ...formData, taxPaid: e.target.value })}
              />
            </div>
          </Card>

          <Card title="Tax Calculation" subtitle="Corporate tax at 24%">
            <div className="space-y-4">
              <div className="flex justify-between items-center py-3 border-b border-gray-200">
                <span className="text-gray-700 font-medium">Gross Income</span>
                <span className="text-xl font-bold text-gray-900">${totals.grossIncome.toLocaleString()}</span>
              </div>
              <div className="flex justify-between items-center py-3 border-b border-gray-200">
                <span className="text-gray-700 font-medium">Operating Expenses</span>
                <span className="text-xl font-bold text-gray-900">-${totals.operatingExpenses.toLocaleString()}</span>
              </div>
              <div className="flex justify-between items-center py-3 border-b border-gray-200">
                <span className="text-gray-700 font-medium">Capital Allowances</span>
                <span className="text-xl font-bold text-gray-900">-${totals.capitalAllowances.toLocaleString()}</span>
              </div>
              <div className="flex justify-between items-center py-3 border-b border-gray-200">
                <span className="text-gray-700 font-medium">Taxable Income</span>
                <span className="text-xl font-bold text-gray-900">${totals.taxableIncome.toLocaleString()}</span>
              </div>
              <div className="flex justify-between items-center py-4 bg-blue-50 rounded-lg px-4">
                <span className="text-gray-900 font-bold text-lg">Tax Payable (24%)</span>
                <span className="text-3xl font-bold text-blue-600">${totals.taxPayable.toLocaleString()}</span>
              </div>
              <div className="flex justify-between items-center py-3 border-b border-gray-200">
                <span className="text-gray-700 font-medium">Tax Already Paid</span>
                <span className="text-xl font-bold text-gray-900">-${totals.taxPaid.toLocaleString()}</span>
              </div>
              <div className="flex justify-between items-center py-4 bg-green-50 rounded-lg px-4">
                <span className="text-gray-900 font-bold text-lg">
                  {totals.balance >= 0 ? 'Balance Due' : 'Refund Due'}
                </span>
                <span className={`text-3xl font-bold ${totals.balance >= 0 ? 'text-red-600' : 'text-green-600'}`}>
                  ${Math.abs(totals.balance).toLocaleString()}
                </span>
              </div>
            </div>
          </Card>

          <div className="flex space-x-4">
            <Button type="submit" disabled={loading} className="flex-1">
              {loading ? 'Submitting...' : 'Submit Tax Return'}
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
