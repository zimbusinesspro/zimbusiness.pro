'use client';

import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Navbar from '@/components/dashboard/Navbar';
import Card from '@/components/ui/Card';
import Input from '@/components/ui/Input';
import Button from '@/components/ui/Button';
import { calculateIncomeTax, calculateVAT, calculateCapitalGainsTax, calculatePAYE } from '@/lib/tax/calculators';
import { INCOME_TAX_BRACKETS, VAT_RATE } from '@/lib/tax/rates';

export default function CalculatorsPage() {
  const router = useRouter();
  const [user, setUser] = useState<any>(null);
  const [activeCalculator, setActiveCalculator] = useState<'income' | 'vat' | 'capital' | 'paye'>('income');

  const [incomeTaxInput, setIncomeTaxInput] = useState('');
  const [incomeTaxResult, setIncomeTaxResult] = useState<any>(null);

  const [vatAmount, setVatAmount] = useState('');
  const [vatInclusive, setVatInclusive] = useState(false);
  const [vatResult, setVatResult] = useState<any>(null);

  const [capitalGain, setCapitalGain] = useState('');
  const [capitalGainResult, setCapitalGainResult] = useState<number | null>(null);

  const [monthlyIncome, setMonthlyIncome] = useState('');
  const [payeResult, setPayeResult] = useState<number | null>(null);

  useEffect(() => {
    const token = localStorage.getItem('token');
    const userData = localStorage.getItem('user');

    if (!token || !userData) {
      router.push('/login');
      return;
    }

    setUser(JSON.parse(userData));
  }, [router]);

  const handleIncomeTaxCalculate = () => {
    const amount = parseFloat(incomeTaxInput);
    if (!isNaN(amount) && amount >= 0) {
      const result = calculateIncomeTax(amount);
      setIncomeTaxResult(result);
    }
  };

  const handleVATCalculate = () => {
    const amount = parseFloat(vatAmount);
    if (!isNaN(amount) && amount >= 0) {
      const result = calculateVAT(amount, vatInclusive);
      setVatResult(result);
    }
  };

  const handleCapitalGainCalculate = () => {
    const amount = parseFloat(capitalGain);
    if (!isNaN(amount) && amount >= 0) {
      const result = calculateCapitalGainsTax(amount);
      setCapitalGainResult(result);
    }
  };

  const handlePAYECalculate = () => {
    const amount = parseFloat(monthlyIncome);
    if (!isNaN(amount) && amount >= 0) {
      const result = calculatePAYE(amount);
      setPayeResult(result);
    }
  };

  if (!user) {
    return null;
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar user={user} />

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900">Tax Calculators</h1>
          <p className="text-gray-600 mt-2">Calculate your tax obligations with ZIMRA rates</p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
          <div className="lg:col-span-1">
            <Card title="Calculator Type">
              <div className="space-y-2">
                {[
                  { id: 'income', label: 'Income Tax', icon: '💰' },
                  { id: 'vat', label: 'VAT', icon: '🧾' },
                  { id: 'capital', label: 'Capital Gains', icon: '📈' },
                  { id: 'paye', label: 'PAYE', icon: '💼' },
                ].map((calc) => (
                  <button
                    key={calc.id}
                    onClick={() => setActiveCalculator(calc.id as any)}
                    className={`w-full text-left px-4 py-3 rounded-lg font-medium transition-all ${
                      activeCalculator === calc.id
                        ? 'bg-blue-600 text-white'
                        : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                    }`}
                  >
                    <span className="mr-2">{calc.icon}</span>
                    {calc.label}
                  </button>
                ))}
              </div>
            </Card>
          </div>

          <div className="lg:col-span-3">
            {activeCalculator === 'income' && (
              <Card title="Income Tax Calculator" subtitle="Calculate tax on your annual income">
                <div className="space-y-6">
                  <Input
                    label="Annual Taxable Income (USD)"
                    type="number"
                    placeholder="100000"
                    value={incomeTaxInput}
                    onChange={(e) => setIncomeTaxInput(e.target.value)}
                  />
                  <Button onClick={handleIncomeTaxCalculate}>Calculate Tax</Button>

                  {incomeTaxResult && (
                    <div className="mt-6 space-y-4">
                      <div className="bg-blue-50 border border-blue-200 rounded-lg p-6">
                        <h3 className="text-lg font-semibold text-gray-900 mb-4">Tax Calculation Results</h3>
                        <div className="grid grid-cols-2 gap-4">
                          <div>
                            <p className="text-sm text-gray-600">Taxable Income</p>
                            <p className="text-2xl font-bold text-gray-900">
                              ${incomeTaxResult.taxableIncome.toLocaleString()}
                            </p>
                          </div>
                          <div>
                            <p className="text-sm text-gray-600">Tax Payable</p>
                            <p className="text-2xl font-bold text-blue-600">
                              ${incomeTaxResult.taxPayable.toLocaleString()}
                            </p>
                          </div>
                          <div>
                            <p className="text-sm text-gray-600">Effective Rate</p>
                            <p className="text-xl font-semibold text-gray-900">
                              {incomeTaxResult.effectiveRate.toFixed(2)}%
                            </p>
                          </div>
                          <div>
                            <p className="text-sm text-gray-600">Net Income</p>
                            <p className="text-xl font-semibold text-green-600">
                              ${(incomeTaxResult.taxableIncome - incomeTaxResult.taxPayable).toLocaleString()}
                            </p>
                          </div>
                        </div>
                      </div>

                      <div className="bg-white border border-gray-200 rounded-lg p-6">
                        <h4 className="font-semibold text-gray-900 mb-3">Tax Breakdown by Bracket</h4>
                        <div className="space-y-2">
                          {incomeTaxResult.breakdown.map((item: any, index: number) => (
                            <div key={index} className="flex justify-between items-center py-2 border-b border-gray-100">
                              <div>
                                <p className="font-medium text-gray-900">{item.bracket}</p>
                                <p className="text-sm text-gray-600">
                                  ${item.amount.toLocaleString()} @ {item.rate}%
                                </p>
                              </div>
                              <p className="font-semibold text-gray-900">${item.tax.toLocaleString()}</p>
                            </div>
                          ))}
                        </div>
                      </div>

                      <div className="bg-gray-50 border border-gray-200 rounded-lg p-4">
                        <h4 className="font-semibold text-gray-900 mb-2">ZIMRA Tax Brackets (2024/2025)</h4>
                        <div className="space-y-1 text-sm">
                          {INCOME_TAX_BRACKETS.map((bracket, index) => (
                            <p key={index} className="text-gray-700">
                              • {bracket.description}
                            </p>
                          ))}
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              </Card>
            )}

            {activeCalculator === 'vat' && (
              <Card title="VAT Calculator" subtitle={`Calculate VAT at ${VAT_RATE}%`}>
                <div className="space-y-6">
                  <Input
                    label="Amount (USD)"
                    type="number"
                    placeholder="1000"
                    value={vatAmount}
                    onChange={(e) => setVatAmount(e.target.value)}
                  />
                  
                  <div>
                    <label className="flex items-center space-x-2 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={vatInclusive}
                        onChange={(e) => setVatInclusive(e.target.checked)}
                        className="w-4 h-4 text-blue-600 rounded focus:ring-blue-500"
                      />
                      <span className="text-sm font-medium text-gray-700">
                        Amount is VAT inclusive
                      </span>
                    </label>
                  </div>

                  <Button onClick={handleVATCalculate}>Calculate VAT</Button>

                  {vatResult && (
                    <div className="mt-6 bg-blue-50 border border-blue-200 rounded-lg p-6">
                      <h3 className="text-lg font-semibold text-gray-900 mb-4">VAT Calculation Results</h3>
                      <div className="space-y-3">
                        <div className="flex justify-between items-center">
                          <span className="text-gray-700">Base Amount:</span>
                          <span className="text-xl font-bold text-gray-900">
                            ${vatResult.amount.toLocaleString()}
                          </span>
                        </div>
                        <div className="flex justify-between items-center">
                          <span className="text-gray-700">VAT ({VAT_RATE}%):</span>
                          <span className="text-xl font-bold text-blue-600">
                            ${vatResult.vat.toLocaleString()}
                          </span>
                        </div>
                        <div className="flex justify-between items-center pt-3 border-t border-blue-300">
                          <span className="text-gray-900 font-semibold">Total Amount:</span>
                          <span className="text-2xl font-bold text-gray-900">
                            ${vatResult.total.toLocaleString()}
                          </span>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              </Card>
            )}

            {activeCalculator === 'capital' && (
              <Card title="Capital Gains Tax Calculator" subtitle="Calculate tax on capital gains at 20%">
                <div className="space-y-6">
                  <Input
                    label="Capital Gain Amount (USD)"
                    type="number"
                    placeholder="50000"
                    value={capitalGain}
                    onChange={(e) => setCapitalGain(e.target.value)}
                  />
                  <Button onClick={handleCapitalGainCalculate}>Calculate Tax</Button>

                  {capitalGainResult !== null && (
                    <div className="mt-6 bg-blue-50 border border-blue-200 rounded-lg p-6">
                      <h3 className="text-lg font-semibold text-gray-900 mb-4">Capital Gains Tax Results</h3>
                      <div className="space-y-3">
                        <div className="flex justify-between items-center">
                          <span className="text-gray-700">Capital Gain:</span>
                          <span className="text-xl font-bold text-gray-900">
                            ${parseFloat(capitalGain).toLocaleString()}
                          </span>
                        </div>
                        <div className="flex justify-between items-center">
                          <span className="text-gray-700">Tax Rate:</span>
                          <span className="text-xl font-bold text-gray-900">20%</span>
                        </div>
                        <div className="flex justify-between items-center pt-3 border-t border-blue-300">
                          <span className="text-gray-900 font-semibold">Tax Payable:</span>
                          <span className="text-2xl font-bold text-blue-600">
                            ${capitalGainResult.toLocaleString()}
                          </span>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              </Card>
            )}

            {activeCalculator === 'paye' && (
              <Card title="PAYE Calculator" subtitle="Calculate monthly Pay As You Earn tax">
                <div className="space-y-6">
                  <Input
                    label="Monthly Gross Income (USD)"
                    type="number"
                    placeholder="5000"
                    value={monthlyIncome}
                    onChange={(e) => setMonthlyIncome(e.target.value)}
                  />
                  <Button onClick={handlePAYECalculate}>Calculate PAYE</Button>

                  {payeResult !== null && (
                    <div className="mt-6 bg-blue-50 border border-blue-200 rounded-lg p-6">
                      <h3 className="text-lg font-semibold text-gray-900 mb-4">PAYE Calculation Results</h3>
                      <div className="space-y-3">
                        <div className="flex justify-between items-center">
                          <span className="text-gray-700">Monthly Gross Income:</span>
                          <span className="text-xl font-bold text-gray-900">
                            ${parseFloat(monthlyIncome).toLocaleString()}
                          </span>
                        </div>
                        <div className="flex justify-between items-center">
                          <span className="text-gray-700">Annual Income:</span>
                          <span className="text-xl font-bold text-gray-900">
                            ${(parseFloat(monthlyIncome) * 12).toLocaleString()}
                          </span>
                        </div>
                        <div className="flex justify-between items-center pt-3 border-t border-blue-300">
                          <span className="text-gray-900 font-semibold">Monthly PAYE:</span>
                          <span className="text-2xl font-bold text-blue-600">
                            ${payeResult.toLocaleString()}
                          </span>
                        </div>
                        <div className="flex justify-between items-center">
                          <span className="text-gray-900 font-semibold">Net Monthly Income:</span>
                          <span className="text-2xl font-bold text-green-600">
                            ${(parseFloat(monthlyIncome) - payeResult).toLocaleString()}
                          </span>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              </Card>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}
