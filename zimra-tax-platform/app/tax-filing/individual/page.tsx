'use client';

import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Navbar from '@/components/dashboard/Navbar';
import Card from '@/components/ui/Card';
import Input from '@/components/ui/Input';
import Button from '@/components/ui/Button';
import { calculateIncomeTax } from '@/lib/tax/calculators';

export default function IndividualTaxFilingPage() {
  const router = useRouter();
  const [user, setUser] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);

  const [formData, setFormData] = useState({
    taxYear: new Date().getFullYear(),
    employmentIncome: '',
    businessIncome: '',
    rentalIncome: '',
    investmentIncome: '',
    otherIncome: '',
    allowableDeductions: '',
    medicalAidContributions: '',
    pensionContributions: '',
  });

  useEffect(() => {
    const token = localStorage.getItem('token');
    const userData = localStorage.getItem('user');

    if (!token || !userData) {
      router.push('/login');
      return;
    }

    setUser(JSON.parse(userData));
  }, [router]);

  const calculateTotals = () => {
    const totalIncome = 
      parseFloat(formData.employmentIncome || '0') +
      parseFloat(formData.businessIncome || '0') +
      parseFloat(formData.rentalIncome || '0') +
      parseFloat(formData.investmentIncome || '0') +
      parseFloat(formData.otherIncome || '0');

    const totalDeductions = 
      parseFloat(formData.allowableDeductions || '0') +
      parseFloat(formData.medicalAidContributions || '0') +
      parseFloat(formData.pensionContributions || '0');

    const taxableIncome = Math.max(0, totalIncome - totalDeductions);
    const taxCalculation = calculateIncomeTax(taxableIncome);

    return {
      totalIncome,
      totalDeductions,
      taxableIncome,
      taxPayable: taxCalculation.taxPayable,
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
          type: 'individual',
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
          <h1 className="text-3xl font-bold text-gray-900">Individual Income Tax Return</h1>
          <p className="text-gray-600 mt-2">Complete your personal tax return for ZIMRA</p>
        </div>

        {success && (
          <div className="mb-6 bg-green-50 border border-green-200 text-green-800 px-6 py-4 rounded-lg">
            ✓ Tax return submitted successfully! Redirecting to dashboard...
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-6">
          <Card title="Tax Year">
            <Input
              label="Tax Year"
              type="number"
              value={formData.taxYear}
              onChange={(e) => setFormData({ ...formData, taxYear: parseInt(e.target.value) })}
              required
            />
          </Card>

          <Card title="Income Sources" subtitle="Enter all sources of income">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <Input
                label="Employment Income (USD)"
                type="number"
                placeholder="0.00"
                value={formData.employmentIncome}
                onChange={(e) => setFormData({ ...formData, employmentIncome: e.target.value })}
              />
              <Input
                label="Business Income (USD)"
                type="number"
                placeholder="0.00"
                value={formData.businessIncome}
                onChange={(e) => setFormData({ ...formData, businessIncome: e.target.value })}
              />
              <Input
                label="Rental Income (USD)"
                type="number"
                placeholder="0.00"
                value={formData.rentalIncome}
                onChange={(e) => setFormData({ ...formData, rentalIncome: e.target.value })}
              />
              <Input
                label="Investment Income (USD)"
                type="number"
                placeholder="0.00"
                value={formData.investmentIncome}
                onChange={(e) => setFormData({ ...formData, investmentIncome: e.target.value })}
              />
              <Input
                label="Other Income (USD)"
                type="number"
                placeholder="0.00"
                value={formData.otherIncome}
                onChange={(e) => setFormData({ ...formData, otherIncome: e.target.value })}
              />
            </div>
            <div className="mt-4 p-4 bg-blue-50 rounded-lg">
              <p className="text-sm font-medium text-gray-700">Total Income</p>
              <p className="text-2xl font-bold text-blue-600">${totals.totalIncome.toLocaleString()}</p>
            </div>
          </Card>

          <Card title="Deductions" subtitle="Enter allowable deductions">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <Input
                label="Allowable Deductions (USD)"
                type="number"
                placeholder="0.00"
                value={formData.allowableDeductions}
                onChange={(e) => setFormData({ ...formData, allowableDeductions: e.target.value })}
              />
              <Input
                label="Medical Aid Contributions (USD)"
                type="number"
                placeholder="0.00"
                value={formData.medicalAidContributions}
                onChange={(e) => setFormData({ ...formData, medicalAidContributions: e.target.value })}
              />
              <Input
                label="Pension Contributions (USD)"
                type="number"
                placeholder="0.00"
                value={formData.pensionContributions}
                onChange={(e) => setFormData({ ...formData, pensionContributions: e.target.value })}
              />
            </div>
            <div className="mt-4 p-4 bg-blue-50 rounded-lg">
              <p className="text-sm font-medium text-gray-700">Total Deductions</p>
              <p className="text-2xl font-bold text-blue-600">${totals.totalDeductions.toLocaleString()}</p>
            </div>
          </Card>

          <Card title="Tax Summary" subtitle="Your calculated tax liability">
            <div className="space-y-4">
              <div className="flex justify-between items-center py-3 border-b border-gray-200">
                <span className="text-gray-700 font-medium">Total Income</span>
                <span className="text-xl font-bold text-gray-900">${totals.totalIncome.toLocaleString()}</span>
              </div>
              <div className="flex justify-between items-center py-3 border-b border-gray-200">
                <span className="text-gray-700 font-medium">Total Deductions</span>
                <span className="text-xl font-bold text-gray-900">-${totals.totalDeductions.toLocaleString()}</span>
              </div>
              <div className="flex justify-between items-center py-3 border-b border-gray-200">
                <span className="text-gray-700 font-medium">Taxable Income</span>
                <span className="text-xl font-bold text-gray-900">${totals.taxableIncome.toLocaleString()}</span>
              </div>
              <div className="flex justify-between items-center py-4 bg-blue-50 rounded-lg px-4">
                <span className="text-gray-900 font-bold text-lg">Tax Payable</span>
                <span className="text-3xl font-bold text-blue-600">${totals.taxPayable.toLocaleString()}</span>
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
