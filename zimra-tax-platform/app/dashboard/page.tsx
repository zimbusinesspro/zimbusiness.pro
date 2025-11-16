'use client';

import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Navbar from '@/components/dashboard/Navbar';
import StatCard from '@/components/dashboard/StatCard';
import Card from '@/components/ui/Card';
import Button from '@/components/ui/Button';
import Link from 'next/link';
import { TaxReturn } from '@/types';

export default function DashboardPage() {
  const router = useRouter();
  const [user, setUser] = useState<any>(null);
  const [returns, setReturns] = useState<TaxReturn[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem('token');
    const userData = localStorage.getItem('user');

    if (!token || !userData) {
      router.push('/login');
      return;
    }

    setUser(JSON.parse(userData));
    fetchTaxReturns(token);
  }, [router]);

  const fetchTaxReturns = async (token: string) => {
    try {
      const response = await fetch('/api/tax-returns', {
        headers: {
          'Authorization': `Bearer ${token}`,
        },
      });

      if (response.ok) {
        const data = await response.json();
        setReturns(data.returns || []);
      }
    } catch (error) {
      console.error('Failed to fetch tax returns:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading...</p>
        </div>
      </div>
    );
  }

  const draftReturns = returns.filter(r => r.status === 'draft').length;
  const submittedReturns = returns.filter(r => r.status === 'submitted').length;
  const currentYear = new Date().getFullYear();

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar user={user} />

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900">
            Welcome back, {user?.firstName}!
          </h1>
          <p className="text-gray-600 mt-2">
            Manage your tax obligations and stay compliant with ZIMRA
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <StatCard
            title="Total Returns"
            value={returns.length}
            subtitle="All time"
            color="blue"
          />
          <StatCard
            title="Draft Returns"
            value={draftReturns}
            subtitle="In progress"
            color="yellow"
          />
          <StatCard
            title="Submitted"
            value={submittedReturns}
            subtitle="This year"
            color="green"
          />
          <StatCard
            title="Tax Year"
            value={currentYear}
            subtitle="Current period"
            color="purple"
          />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
          <Card title="Quick Actions" subtitle="Common tax tasks">
            <div className="space-y-3">
              <Link href="/tax-filing/individual">
                <Button className="w-full justify-start" variant="outline">
                  📄 File Individual Income Tax
                </Button>
              </Link>
              {user?.role === 'corporate' && (
                <Link href="/tax-filing/corporate">
                  <Button className="w-full justify-start" variant="outline">
                    🏢 File Corporate Tax Return
                  </Button>
                </Link>
              )}
              <Link href="/tax-filing/vat">
                <Button className="w-full justify-start" variant="outline">
                  💰 Submit VAT Return
                </Button>
              </Link>
              <Link href="/calculators">
                <Button className="w-full justify-start" variant="outline">
                  🧮 Tax Calculators
                </Button>
              </Link>
            </div>
          </Card>

          <Card title="Upcoming Deadlines" subtitle="Stay on track">
            <div className="space-y-4">
              <div className="flex items-start space-x-3 p-3 bg-red-50 rounded-lg border border-red-200">
                <div className="flex-shrink-0 w-12 h-12 bg-red-600 rounded-lg flex items-center justify-center text-white font-bold">
                  31
                </div>
                <div>
                  <h4 className="font-semibold text-gray-900">Individual Tax Returns</h4>
                  <p className="text-sm text-gray-600">Due: March 31, {currentYear}</p>
                </div>
              </div>

              <div className="flex items-start space-x-3 p-3 bg-yellow-50 rounded-lg border border-yellow-200">
                <div className="flex-shrink-0 w-12 h-12 bg-yellow-600 rounded-lg flex items-center justify-center text-white font-bold">
                  25
                </div>
                <div>
                  <h4 className="font-semibold text-gray-900">VAT Returns</h4>
                  <p className="text-sm text-gray-600">Due: 25th of each month</p>
                </div>
              </div>

              <div className="flex items-start space-x-3 p-3 bg-blue-50 rounded-lg border border-blue-200">
                <div className="flex-shrink-0 w-12 h-12 bg-blue-600 rounded-lg flex items-center justify-center text-white font-bold">
                  10
                </div>
                <div>
                  <h4 className="font-semibold text-gray-900">PAYE Returns</h4>
                  <p className="text-sm text-gray-600">Due: 10th of each month</p>
                </div>
              </div>
            </div>
          </Card>
        </div>

        <Card title="Recent Tax Returns" subtitle="Your filing history">
          {returns.length === 0 ? (
            <div className="text-center py-12">
              <p className="text-gray-500 mb-4">No tax returns filed yet</p>
              <Link href="/tax-filing/individual">
                <Button>File Your First Return</Button>
              </Link>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-gray-200">
                    <th className="text-left py-3 px-4 font-semibold text-gray-700">Type</th>
                    <th className="text-left py-3 px-4 font-semibold text-gray-700">Tax Year</th>
                    <th className="text-left py-3 px-4 font-semibold text-gray-700">Status</th>
                    <th className="text-left py-3 px-4 font-semibold text-gray-700">Date</th>
                  </tr>
                </thead>
                <tbody>
                  {returns.slice(0, 5).map((ret) => (
                    <tr key={ret.id} className="border-b border-gray-100 hover:bg-gray-50">
                      <td className="py-3 px-4 capitalize">{ret.type}</td>
                      <td className="py-3 px-4">{ret.taxYear}</td>
                      <td className="py-3 px-4">
                        <span className={`px-3 py-1 rounded-full text-xs font-medium ${
                          ret.status === 'submitted' ? 'bg-green-100 text-green-800' :
                          ret.status === 'draft' ? 'bg-yellow-100 text-yellow-800' :
                          ret.status === 'approved' ? 'bg-blue-100 text-blue-800' :
                          'bg-red-100 text-red-800'
                        }`}>
                          {ret.status}
                        </span>
                      </td>
                      <td className="py-3 px-4 text-gray-600">
                        {new Date(ret.createdAt).toLocaleDateString()}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </Card>
      </main>
    </div>
  );
}
