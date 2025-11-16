import fs from 'fs';
import path from 'path';
import { User, TaxReturn } from '@/types';

const DATA_DIR = path.join(process.cwd(), 'data');

function ensureDataDir() {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
}

function readJSON<T>(filename: string): T[] {
  ensureDataDir();
  const filePath = path.join(DATA_DIR, filename);
  if (!fs.existsSync(filePath)) {
    return [];
  }
  const data = fs.readFileSync(filePath, 'utf-8');
  return JSON.parse(data);
}

function writeJSON<T>(filename: string, data: T[]) {
  ensureDataDir();
  const filePath = path.join(DATA_DIR, filename);
  fs.writeFileSync(filePath, JSON.stringify(data, null, 2));
}

export const userStorage = {
  getAll: (): User[] => readJSON<User>('users.json'),
  
  getById: (id: string): User | undefined => {
    const users = readJSON<User>('users.json');
    return users.find(u => u.id === id);
  },
  
  getByEmail: (email: string): User | undefined => {
    const users = readJSON<User>('users.json');
    return users.find(u => u.email.toLowerCase() === email.toLowerCase());
  },
  
  create: (user: User): User => {
    const users = readJSON<User>('users.json');
    users.push(user);
    writeJSON('users.json', users);
    return user;
  },
  
  update: (id: string, updates: Partial<User>): User | undefined => {
    const users = readJSON<User>('users.json');
    const index = users.findIndex(u => u.id === id);
    if (index === -1) return undefined;
    users[index] = { ...users[index], ...updates };
    writeJSON('users.json', users);
    return users[index];
  },
};

export const taxReturnStorage = {
  getAll: (): TaxReturn[] => readJSON<TaxReturn>('tax-returns.json'),
  
  getById: (id: string): TaxReturn | undefined => {
    const returns = readJSON<TaxReturn>('tax-returns.json');
    return returns.find(r => r.id === id);
  },
  
  getByUserId: (userId: string): TaxReturn[] => {
    const returns = readJSON<TaxReturn>('tax-returns.json');
    return returns.filter(r => r.userId === userId);
  },
  
  create: (taxReturn: TaxReturn): TaxReturn => {
    const returns = readJSON<TaxReturn>('tax-returns.json');
    returns.push(taxReturn);
    writeJSON('tax-returns.json', returns);
    return taxReturn;
  },
  
  update: (id: string, updates: Partial<TaxReturn>): TaxReturn | undefined => {
    const returns = readJSON<TaxReturn>('tax-returns.json');
    const index = returns.findIndex(r => r.id === id);
    if (index === -1) return undefined;
    returns[index] = { ...returns[index], ...updates, updatedAt: new Date().toISOString() };
    writeJSON('tax-returns.json', returns);
    return returns[index];
  },
  
  delete: (id: string): boolean => {
    const returns = readJSON<TaxReturn>('tax-returns.json');
    const filtered = returns.filter(r => r.id !== id);
    if (filtered.length === returns.length) return false;
    writeJSON('tax-returns.json', filtered);
    return true;
  },
};
