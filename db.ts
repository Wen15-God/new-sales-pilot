import { Customer, Region } from '../types';
import { initializeApp, getApps, deleteApp } from 'firebase/app';
import { getFirestore, collection, onSnapshot, addDoc, query, orderBy, Timestamp } from 'firebase/firestore';

const STORAGE_KEY_CONFIG = 'salespilot_firebase_config';
const STORAGE_KEY_DATA = 'customers';

// --- MOCK DATA FOR INITIAL LOCAL LOAD ---
const MOCK_CUSTOMERS: Customer[] = [
  { id: '1', name: 'Sarah Mitchell', email: 'sarah.m@example.com.au', phone: '+61 412 345 678', company: 'Mitchell Designs', status: 'Active', lastOrderDate: '2024-03-10', region: Region.AU },
  { id: '2', name: 'James O\'Connor', email: 'j.oconnor@sydneytech.com', phone: '+61 498 765 432', company: 'Sydney Tech', status: 'Lead', lastOrderDate: '2024-02-28', region: Region.AU },
  { id: '6', name: 'Tan Wei Ming', email: 'weiming.tan@sgcorp.com', phone: '+65 9123 4567', company: 'SG Corp', status: 'Active', lastOrderDate: '2024-03-12', region: Region.SG },
  { id: '7', name: 'Alicia Lim', email: 'alicia.lim@retail.sg', phone: '+65 8123 9876', company: 'Retail SG', status: 'Lead', lastOrderDate: '2024-03-05', region: Region.SG },
];

class DatabaseService {
  private db: any = null; // Firestore instance
  private isCloudEnabled = false;

  constructor() {
    this.initialize();
  }

  private initialize() {
    const savedConfig = localStorage.getItem(STORAGE_KEY_CONFIG);
    if (savedConfig) {
      try {
        const config = JSON.parse(savedConfig);
        // Check if an app is already initialized to prevent "Duplicate App" errors
        if (!getApps().length) {
           const app = initializeApp(config);
           this.db = getFirestore(app);
        } else {
           this.db = getFirestore(getApps()[0]);
        }
        this.isCloudEnabled = true;
        console.log("✅ Firebase Cloud Sync Active");
      } catch (e) {
        console.error("❌ Firebase initialization failed. Reverting to local storage.", e);
        this.isCloudEnabled = false;
      }
    } else {
        console.log("ℹ️ No Cloud Config found. Using Local Storage.");
        // Initialize LocalStorage with mock data if empty
        const stored = localStorage.getItem(STORAGE_KEY_DATA);
        if (!stored) {
            localStorage.setItem(STORAGE_KEY_DATA, JSON.stringify(MOCK_CUSTOMERS));
        }
    }
  }

  public isConfigured(): boolean {
    return this.isCloudEnabled;
  }

  public async saveConfig(configStr: string): Promise<boolean> {
    try {
        // Basic validation
        const config = JSON.parse(configStr);
        if (!config.projectId || !config.apiKey) throw new Error("Invalid Config");

        // Save
        localStorage.setItem(STORAGE_KEY_CONFIG, configStr);
        return true;
    } catch (e) {
        console.error(e);
        return false;
    }
  }

  public clearConfig() {
    localStorage.removeItem(STORAGE_KEY_CONFIG);
    // We need to reload to clear the firebase instance effectively in this simple implementation
    window.location.reload();
  }

  // Subscribe to Real-time Updates
  subscribeToCustomers(onUpdate: (customers: Customer[]) => void): () => void {
    if (this.isCloudEnabled && this.db) {
      try {
        const q = query(collection(this.db, 'customers'), orderBy('lastOrderDate', 'desc'));
        
        const unsubscribe = onSnapshot(q, (snapshot) => {
          const customers = snapshot.docs.map(doc => ({
            id: doc.id,
            ...doc.data()
          })) as Customer[];
          onUpdate(customers);
        }, (error) => {
          console.error("Firestore sync error:", error);
          // Fallback to local if permission denied or quota exceeded
          this.loadLocal(onUpdate);
        });
        
        return unsubscribe;
      } catch (e) {
        console.error("Subscription failed", e);
        return () => {};
      }
    } else {
      // Local Storage Polling
      this.loadLocal(onUpdate);
      const interval = setInterval(() => this.loadLocal(onUpdate), 1000);
      return () => clearInterval(interval);
    }
  }

  private loadLocal(onUpdate: (customers: Customer[]) => void) {
    const stored = localStorage.getItem(STORAGE_KEY_DATA);
    if (stored) {
        onUpdate(JSON.parse(stored));
    }
  }

  // Add New Customer
  async addCustomer(customerData: Omit<Customer, 'id'>): Promise<void> {
    if (this.isCloudEnabled && this.db) {
      try {
        await addDoc(collection(this.db, 'customers'), {
            ...customerData,
            createdAt: Timestamp.now()
        });
      } catch (e) {
        console.error("Cloud save failed, trying local backup", e);
        this.addCustomerLocal(customerData);
      }
    } else {
      this.addCustomerLocal(customerData);
    }
  }

  private addCustomerLocal(customerData: Omit<Customer, 'id'>) {
      const stored = localStorage.getItem(STORAGE_KEY_DATA);
      const customers: Customer[] = stored ? JSON.parse(stored) : [];
      
      const newCustomer: Customer = {
        ...customerData,
        id: Math.random().toString(36).substr(2, 9)
      };
      
      customers.unshift(newCustomer);
      localStorage.setItem(STORAGE_KEY_DATA, JSON.stringify(customers));
  }
}

export const db = new DatabaseService();