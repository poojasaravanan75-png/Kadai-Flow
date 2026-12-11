import React, { useState, useMemo, useEffect } from 'react';

type NavTab =
  | 'Dashboard'
  | 'POS Billing'
  | 'Menu'
  | 'Categories'
  | 'Order History'
  | 'Sales Reports'
  | 'Subscription';

type AuthSubView =
  | 'login'
  | 'forgot-password'
  | 'password-reset'
  | 'email-verification';
type AppScreen =
  | 'landing'
  | 'auth'
  | 'register'
  | 'welcome'
  | 'trial-expired'
  | 'dashboard';

type OrderTypeOption = 'Dine-in' | 'Takeaway';
type PlanCycle = 'Free Trial' | 'Monthly' | 'Quarterly' | 'Annual';

type InvoiceLineItem = {
  name: string;
  qty: number;
  rate: number;
  amount: number;
};

type TransactionRow = {
  orderNum: number;
  orderType: OrderTypeOption;
  items: string;
  lineItems: InvoiceLineItem[];
  subtotal: number;
  discount: number;
  taxableAmount: number;
  amount: number;
  dateTimeLabel: string;
  customer: string;
};

type MenuProduct = {
  id: string;
  name: string;
  category: string;
  price: number;
  description: string;
  availableForBilling: boolean;
  ordersLabel?: string;
};

type CartItem = {
  product: MenuProduct;
  qty: number;
};

type CategoryItem = {
  id: string;
  name: string;
  productCount: number;
};

type BillingSubView =
  | 'pos'
  | 'bill-success'
  | 'invoice-detail'
  | 'export-local';

type AdminRestaurantRecord = {
  id: string;
  name: string;
  owner: string;
  phone: string;
  email: string;
  cuisine: string;
  city: string;
  plan: PlanCycle | 'Free trial';
  renewsOrExpires: string;
  status: 'Active' | 'Trial' | 'Expired';
  paymentState: string;
};

const LANDING_BG_IMAGE =
  'https://images.unsplash.com/photo-1589301760014-d929f3979dbc?auto=format&fit=crop&w=1600&q=80';

const SALES_POINTS = [
  { label: 'Mon', value: 14200 },
  { label: 'Tue', value: 16800 },
  { label: 'Wed', value: 15400 },
  { label: 'Thu', value: 19200 },
  { label: 'Fri', value: 21500 },
  { label: 'Sat', value: 24900 },
  { label: 'Sun', value: 18450 },
];

const INITIAL_CATEGORIES: CategoryItem[] = [
  { id: 'cat-1', name: 'Breakfast/Tiffin', productCount: 0 },
  { id: 'cat-2', name: 'Lunch', productCount: 0 },
  { id: 'cat-3', name: 'Dinner', productCount: 0 },
  { id: 'cat-4', name: 'Snacks', productCount: 0 },
  { id: 'cat-5', name: 'Beverages', productCount: 0 },
  { id: 'cat-6', name: 'Desserts', productCount: 0 },
  { id: 'cat-7', name: 'Others', productCount: 0 },
];

const INITIAL_ADMIN_RESTAURANTS: AdminRestaurantRecord[] = [
  {
    id: 'r-1',
    name: 'Sri Krishna Bakery',
    owner: 'Karthik S.',
    phone: '9840112233',
    email: 'karthik@srikrishnabakery.in',
    cuisine: 'Bakery & Sweets',
    city: 'Chennai',
    plan: 'Annual',
    renewsOrExpires: '27 Nov 2027',
    status: 'Active',
    paymentState: 'Razorpay · Paid',
  },
  {
    id: 'r-2',
    name: 'Madurai Tiffin House',
    owner: 'Senthil M.',
    phone: '9840223344',
    email: 'senthil@maduraitiffin.in',
    cuisine: 'South Indian',
    city: 'Madurai',
    plan: 'Monthly',
    renewsOrExpires: '26 Dec 2026',
    status: 'Active',
    paymentState: 'Razorpay · Paid',
  },
  {
    id: 'r-3',
    name: 'Annapoorna Kitchen',
    owner: 'Arun K.',
    phone: '9840334455',
    email: 'arun@annapoornakitchen.in',
    cuisine: 'Tiffin & Filter Coffee',
    city: 'Chennai',
    plan: 'Free trial',
    renewsOrExpires: '27 Dec 2026',
    status: 'Trial',
    paymentState: 'No payment due',
  },
  {
    id: 'r-4',
    name: 'The Corner Cafe',
    owner: 'Divya R.',
    phone: '9840445566',
    email: 'divya@cornercafe.in',
    cuisine: 'Multi-Cuisine',
    city: 'Coimbatore',
    plan: 'Monthly',
    renewsOrExpires: '24 Nov 2026',
    status: 'Expired',
    paymentState: 'Renewal pending',
  },
];

const UI = {
  pageBg: '#f6f4f0',
  surface: '#ffffff',
  surfaceWarm: '#fffaf5',
  surfaceMuted: '#faf8f5',
  border: '#e7e2da',
  borderStrong: '#d6cfc4',
  text: '#18181b',
  textMuted: '#64748b',
  accent: '#ea580c',
  accentHover: '#c2410c',
  accentSoft: '#fff3eb',
  accentBorder: '#fdba74',
  shadowCard:
    '0 8px 24px -8px rgba(24, 24, 27, 0.06), 0 2px 6px -1px rgba(24, 24, 27, 0.04)',
  shadowElevated:
    '0 14px 32px -10px rgba(24, 24, 27, 0.1), 0 4px 10px -2px rgba(24, 24, 27, 0.05)',
};

function getKadaiPrefix(name: string): string {
  const cleaned = name.replace(/[^a-zA-Z]/g, '').toUpperCase();
  if (cleaned.length >= 2) return cleaned.slice(0, 2);
  if (cleaned.length === 1) return `${cleaned}K`;
  return 'KF';
}

function KadaiFlowLogo({ size = 30 }: { size?: number }) {
  const iconSize = Math.round(size * 0.56);
  return (
    <div
      style={{
        width: `${size}px`,
        height: `${size}px`,
        borderRadius: '10px',
        background: 'linear-gradient(135deg, #f97316 0%, #ea580c 100%)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        flexShrink: 0,
        boxShadow: '0 8px 18px rgba(234, 88, 12, 0.28)',
      }}
    >
      <svg
        width={iconSize}
        height={iconSize}
        viewBox="0 0 24 24"
        fill="none"
        stroke="#ffffff"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d="M8 3c0 1.5-1 2-1 3.5" />
        <path d="M12 2.5c0 1.5-1 2-1 3.5" />
        <path d="M16 3c0 1.5-1 2-1 3.5" />
        <path d="M4 11h16a6 6 0 0 1-6 6h-4a6 6 0 0 1-6-6Z" fill="#ffffff" />
        <path d="M8 19h8" />
      </svg>
    </div>
  );
}

function NavIcon({ tab, active }: { tab: NavTab; active: boolean }) {
  const stroke = active ? '#fb923c' : '#94a3b8';
  const commonProps = {
    width: 15,
    height: 15,
    viewBox: '0 0 24 24',
    fill: 'none',
    stroke,
    strokeWidth: 2,
    strokeLinecap: 'round' as const,
    strokeLinejoin: 'round' as const,
    style: { flexShrink: 0 },
  };

  switch (tab) {
    case 'POS Billing':
      return (
        <svg {...commonProps}>
          <rect x="4" y="3" width="16" height="18" rx="2" />
          <path d="M8 7h8" />
          <path d="M8 11h8" />
          <path d="M8 15h5" />
        </svg>
      );
    case 'Menu':
      return (
        <svg {...commonProps}>
          <path d="M3 2v7c0 1.1.9 2 2 2h4a2 2 0 0 0 2-2V2" />
          <path d="M7 2v20" />
          <path d="M21 15V2v0a5 5 0 0 0-5 5v6c0 1.1.9 2 2 2h3Zm0 0v7" />
        </svg>
      );
    case 'Categories':
      return (
        <svg {...commonProps}>
          <path d="M20 20a2 2 0 0 0 2-2V8a2 2 0 0 0-2-2h-7.9a2 2 0 0 1-1.69-.9L9.6 3.9A2 2 0 0 0 7.93 3H4a2 2 0 0 0-2 2v13a2 2 0 0 0 2 2Z" />
        </svg>
      );
    case 'Dashboard':
      return (
        <svg {...commonProps}>
          <rect x="3" y="3" width="7" height="9" rx="1" />
          <rect x="14" y="3" width="7" height="5" rx="1" />
          <rect x="14" y="12" width="7" height="9" rx="1" />
          <rect x="3" y="16" width="7" height="5" rx="1" />
        </svg>
      );
    case 'Order History':
      return (
        <svg {...commonProps}>
          <path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8" />
          <path d="M3 3v5h5" />
          <path d="M12 7v5l4 2" />
        </svg>
      );
    case 'Sales Reports':
      return (
        <svg {...commonProps}>
          <path d="M3 3v18h18" />
          <path d="m19 9-5 5-4-4-3 3" />
        </svg>
      );
    case 'Subscription':
      return (
        <svg {...commonProps}>
          <path d="M12 2l2.9 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l7.1-1.01L12 2z" />
        </svg>
      );
  }
}

type MobileBottomNavProps = {
  activeNav: NavTab;
  superAdminMode: boolean;
  onSelectTab: (tab: NavTab) => void;
  onLogout: () => void;
};

function MobileBottomNav({
  activeNav,
  superAdminMode,
  onSelectTab,
  onLogout,
}: MobileBottomNavProps) {
  const [showMore, setShowMore] = useState(false);

  const primaryTabs: { id: NavTab; label: string; icon: string }[] = [
    { id: 'POS Billing', label: 'POS', icon: '🧾' },
    { id: 'Menu', label: 'Menu', icon: '🍽️' },
    { id: 'Order History', label: 'Orders', icon: '📋' },
    { id: 'Dashboard', label: 'Home', icon: '📊' },
  ];

  const moreTabs: { id: NavTab; label: string; icon: string }[] = [
    { id: 'Categories', label: 'Categories', icon: '📁' },
    { id: 'Sales Reports', label: 'Sales Reports', icon: '📈' },
    { id: 'Subscription', label: 'Subscription', icon: '⭐' },
  ];

  const isMoreTabActive =
    !superAdminMode && moreTabs.some((item) => item.id === activeNav);

  const handleMoreSelect = (tab: NavTab) => {
    onSelectTab(tab);
    setShowMore(false);
  };

  return (
    <>
      {showMore && (
        <div
          onClick={() => setShowMore(false)}
          style={{
            position: 'fixed',
            inset: 0,
            zIndex: 48,
            backgroundColor: 'rgba(15, 23, 42, 0.44)',
            backdropFilter: 'blur(3px)',
            display: 'flex',
            alignItems: 'flex-end',
            justifyContent: 'center',
            padding: '0 12px 76px',
            boxSizing: 'border-box',
          }}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            style={{
              width: '100%',
              maxWidth: '420px',
              backgroundColor: UI.surface,
              border: `1px solid ${UI.border}`,
              borderRadius: '18px',
              padding: '10px',
              boxShadow: UI.shadowElevated,
              display: 'flex',
              flexDirection: 'column',
              gap: '4px',
              boxSizing: 'border-box',
            }}
          >
            {moreTabs.map((item) => {
              const selected = !superAdminMode && activeNav === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleMoreSelect(item.id)}
                  style={{
                    width: '100%',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '10px',
                    padding: '11px 13px',
                    borderRadius: '12px',
                    border: 'none',
                    backgroundColor: selected ? UI.accentSoft : 'transparent',
                    color: selected ? UI.accent : UI.text,
                    fontSize: '13px',
                    fontWeight: selected ? 700 : 600,
                    cursor: 'pointer',
                    textAlign: 'left',
                  }}
                >
                  <span style={{ fontSize: '15px' }}>{item.icon}</span>
                  <span>{item.label}</span>
                </button>
              );
            })}

            <div
              style={{
                height: '1px',
                backgroundColor: UI.border,
                margin: '4px 6px',
              }}
            />

            <button
              type="button"
              onClick={() => {
                setShowMore(false);
                onLogout();
              }}
              style={{
                width: '100%',
                display: 'flex',
                alignItems: 'center',
                gap: '10px',
                padding: '11px 13px',
                borderRadius: '12px',
                border: 'none',
                backgroundColor: 'transparent',
                color: '#dc2626',
                fontSize: '13px',
                fontWeight: 600,
                cursor: 'pointer',
                textAlign: 'left',
              }}
            >
              <span>←</span>
              <span>Logout</span>
            </button>
          </div>
        </div>
      )}

      <nav
        aria-label="Mobile Bottom Navigation"
        style={{
          position: 'fixed',
          left: 0,
          right: 0,
          bottom: 0,
          zIndex: 49,
          height: '64px',
          backgroundColor: 'rgba(255, 255, 255, 0.96)',
          backdropFilter: 'blur(10px)',
          borderTop: `1px solid ${UI.border}`,
          boxShadow: '0 -8px 24px rgba(24, 24, 27, 0.06)',
          display: 'grid',
          gridTemplateColumns: 'repeat(5, minmax(0, 1fr))',
          alignItems: 'center',
          padding: '0 6px',
          boxSizing: 'border-box',
        }}
      >
        {primaryTabs.map((tab) => {
          const isActive = !superAdminMode && !showMore && activeNav === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => {
                onSelectTab(tab.id);
                setShowMore(false);
              }}
              style={{
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '3px',
                height: '52px',
                border: 'none',
                borderRadius: '12px',
                backgroundColor: isActive ? UI.accentSoft : 'transparent',
                color: isActive ? UI.accent : UI.textMuted,
                cursor: 'pointer',
                padding: '2px 0',
                minWidth: 0,
              }}
            >
              <span style={{ fontSize: '16px', lineHeight: 1.1 }}>
                {tab.icon}
              </span>
              <span
                style={{
                  fontSize: '10.5px',
                  fontWeight: isActive ? 700 : 600,
                  lineHeight: 1.2,
                  whiteSpace: 'nowrap',
                  overflow: 'hidden',
                  textOverflow: 'ellipsis',
                  maxWidth: '100%',
                }}
              >
                {tab.label}
              </span>
            </button>
          );
        })}

        <button
          type="button"
          aria-expanded={showMore}
          onClick={() => setShowMore((prev) => !prev)}
          style={{
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            gap: '3px',
            height: '52px',
            border: 'none',
            borderRadius: '12px',
            backgroundColor:
              showMore || isMoreTabActive ? UI.accentSoft : 'transparent',
            color: showMore || isMoreTabActive ? UI.accent : UI.textMuted,
            cursor: 'pointer',
            padding: '2px 0',
            minWidth: 0,
          }}
        >
          <span style={{ fontSize: '16px', lineHeight: 1.1, fontWeight: 700 }}>
            ⋮
          </span>
          <span
            style={{
              fontSize: '10.5px',
              fontWeight: showMore || isMoreTabActive ? 700 : 600,
              lineHeight: 1.2,
              whiteSpace: 'nowrap',
            }}
          >
            More
          </span>
        </button>
      </nav>
    </>
  );
}

type CategoryManagementSectionProps = {
  categories: CategoryItem[];
  products: MenuProduct[];
  restaurantName: string;
  city: string;
  kadaiPrefix: string;
  isTabletView: boolean;
  onAddCategory: (name: string) => void;
  onSaveEditedCategory: (id: string, newName: string) => void;
  onConfirmMoveAndDeleteCategory: (
    categoryToDelete: CategoryItem,
    targetCategoryName: string
  ) => void;
  onResetDemo: () => void;
};

function CategoryManagementSection({
  categories,
  products,
  restaurantName,
  isTabletView,
  onAddCategory,
  onSaveEditedCategory,
  onConfirmMoveAndDeleteCategory,
  onResetDemo,
}: CategoryManagementSectionProps) {
  const [newCategoryName, setNewCategoryName] = useState('');
  const [statusMsg, setStatusMsg] = useState('');

  const [editingCategory, setEditingCategory] = useState<CategoryItem | null>(
    null
  );
  const [editModalInput, setEditModalInput] = useState('');
  const [editModalError, setEditModalError] = useState('');

  const [deletingCategory, setDeletingCategory] = useState<CategoryItem | null>(
    null
  );
  const [moveTargetCategory, setMoveTargetCategory] = useState('');

  const handleNameFieldClick = () => {
    if (!newCategoryName.trim()) {
      setNewCategoryName('Starters');
    } else if (newCategoryName.trim().toLowerCase() === 'starters') {
      setNewCategoryName('Lunch');
    }
  };

  const handleAddSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const trimmed = newCategoryName.trim();
    if (!trimmed) {
      setStatusMsg('Please enter a category name.');
      return;
    }
    const duplicate = categories.some(
      (c) => c.name.toLowerCase() === trimmed.toLowerCase()
    );
    if (duplicate) {
      setStatusMsg(`Category "${trimmed}" already exists (duplicate check).`);
      return;
    }
    onAddCategory(trimmed);
    setNewCategoryName('');
    setStatusMsg(`Added category "${trimmed}".`);
  };

  const openEditModal = (cat: CategoryItem) => {
    setEditingCategory(cat);
    setEditModalInput(cat.name);
    setEditModalError('');
  };

  const handleEditModalSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!editingCategory) return;
    const trimmed = editModalInput.trim();
    if (!trimmed) {
      setEditModalError('Category name cannot be empty.');
      return;
    }
    const duplicate = categories.some(
      (c) =>
        c.id !== editingCategory.id &&
        c.name.toLowerCase() === trimmed.toLowerCase()
    );
    if (duplicate) {
      setEditModalError(`Category "${trimmed}" already exists.`);
      return;
    }
    onSaveEditedCategory(editingCategory.id, trimmed);
    setStatusMsg(`Updated category to "${trimmed}".`);
    setEditingCategory(null);
    setEditModalInput('');
    setEditModalError('');
  };

  const openDeleteModal = (cat: CategoryItem) => {
    setDeletingCategory(cat);
    const otherCategories = categories.filter((c) => c.id !== cat.id);
    setMoveTargetCategory(otherCategories[0]?.name || '');
  };

  const handleMoveAndDeleteSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!deletingCategory) return;
    const otherCategories = categories.filter(
      (c) => c.id !== deletingCategory.id
    );
    const chosenTarget =
      moveTargetCategory || otherCategories[0]?.name || 'Others';

    onConfirmMoveAndDeleteCategory(deletingCategory, chosenTarget);
    setStatusMsg(
      otherCategories.length > 0
        ? `Moved products from "${deletingCategory.name}" to "${chosenTarget}" and deleted "${deletingCategory.name}".`
        : `Deleted category "${deletingCategory.name}".`
    );
    setDeletingCategory(null);
    setMoveTargetCategory('');
  };

  const otherCategoryOptions = deletingCategory
    ? categories.filter((c) => c.id !== deletingCategory.id)
    : [];

  return (
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        gap: '16px',
        width: '100%',
        minWidth: 0,
      }}
    >
      <div
        style={{
          display: 'flex',
          flexWrap: 'wrap',
          justifyContent: 'space-between',
          alignItems: 'center',
          gap: '8px',
          minWidth: 0,
        }}
      >
        <div style={{ minWidth: 0 }}>
          <h2
            style={{
              margin: 0,
              fontSize: isTabletView ? '19px' : '21px',
              fontWeight: 800,
              color: UI.text,
              letterSpacing: '-0.02em',
            }}
          >
            Category Management
          </h2>
          <p
            style={{
              margin: '3px 0 0 0',
              fontSize: '12px',
              color: UI.textMuted,
            }}
          >
            Organize menu categories for {restaurantName}
          </p>
        </div>

        <button
          type="button"
          onClick={() => {
            onResetDemo();
            setNewCategoryName('');
            setEditingCategory(null);
            setDeletingCategory(null);
            setStatusMsg('Demo categories reset.');
          }}
          style={{
            backgroundColor: UI.surface,
            color: '#334155',
            border: `1px solid ${UI.border}`,
            borderRadius: '10px',
            padding: '7px 13px',
            fontSize: '12px',
            fontWeight: 600,
            cursor: 'pointer',
            flexShrink: 0,
            boxShadow: '0 2px 6px rgba(15, 23, 42, 0.04)',
          }}
        >
          Reset demo
        </button>
      </div>

      {statusMsg && (
        <div
          style={{
            backgroundColor: UI.accentSoft,
            border: `1px solid ${UI.accentBorder}`,
            color: '#9a3412',
            borderRadius: '12px',
            padding: '10px 14px',
            fontSize: '12px',
            fontWeight: 600,
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            gap: '10px',
          }}
        >
          <span style={{ minWidth: 0, overflowWrap: 'anywhere' }}>
            {statusMsg}
          </span>
          <button
            type="button"
            onClick={() => setStatusMsg('')}
            style={{
              background: 'transparent',
              border: 'none',
              color: '#9a3412',
              fontWeight: 700,
              cursor: 'pointer',
              flexShrink: 0,
            }}
          >
            ✕
          </button>
        </div>
      )}

      <div
        style={{
          display: 'grid',
          gridTemplateColumns: isTabletView
            ? 'minmax(0, 1fr)'
            : 'minmax(0, 1.8fr) minmax(270px, 1fr)',
          gap: '16px',
          alignItems: 'start',
          width: '100%',
          minWidth: 0,
        }}
      >
        <div
          style={{
            backgroundColor: UI.surface,
            border: `1px solid ${UI.border}`,
            borderRadius: '16px',
            padding: isTabletView ? '16px' : '18px',
            minWidth: 0,
            boxSizing: 'border-box',
            boxShadow: UI.shadowCard,
          }}
        >
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              marginBottom: '12px',
            }}
          >
            <span style={{ fontSize: '14px', fontWeight: 700, color: UI.text }}>
              Categories
            </span>
            <span
              style={{
                fontSize: '11px',
                fontWeight: 600,
                color: UI.textMuted,
                backgroundColor: UI.surfaceMuted,
                padding: '4px 10px',
                borderRadius: '999px',
                border: `1px solid ${UI.border}`,
              }}
            >
              {categories.length} categories
            </span>
          </div>

          {categories.length === 0 ? (
            <div
              style={{
                padding: '38px 16px',
                textAlign: 'center',
                border: `1px dashed ${UI.borderStrong}`,
                borderRadius: '14px',
                backgroundColor: UI.surfaceMuted,
              }}
            >
              <div
                style={{
                  marginTop: '6px',
                  fontSize: '14px',
                  fontWeight: 700,
                  color: UI.text,
                }}
              >
                No matching categories
              </div>
              <p
                style={{
                  margin: '4px auto 14px',
                  maxWidth: '300px',
                  fontSize: '12px',
                  color: UI.textMuted,
                }}
              >
                Add a new category on the right or click &ldquo;Reset
                demo&rdquo; to restore default categories.
              </p>
              <button
                type="button"
                onClick={onResetDemo}
                style={{
                  backgroundColor: UI.accent,
                  color: '#ffffff',
                  border: 'none',
                  borderRadius: '10px',
                  padding: '8px 16px',
                  fontSize: '12px',
                  fontWeight: 600,
                  cursor: 'pointer',
                }}
              >
                Reset demo categories
              </button>
            </div>
          ) : (
            <div style={{ overflowX: 'auto', width: '100%' }}>
              <table
                style={{
                  width: '100%',
                  borderCollapse: 'collapse',
                  fontSize: '12.5px',
                  textAlign: 'left',
                  minWidth: '300px',
                }}
              >
                <thead>
                  <tr
                    style={{
                      borderBottom: `1px solid ${UI.border}`,
                      color: UI.textMuted,
                    }}
                  >
                    <th style={{ padding: '9px 8px', fontWeight: 600 }}>
                      Category Name
                    </th>
                    <th style={{ padding: '9px 8px', fontWeight: 600 }}>
                      Products
                    </th>
                    <th
                      style={{
                        padding: '9px 8px',
                        fontWeight: 600,
                        textAlign: 'right',
                      }}
                    >
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {categories.map((cat) => {
                    const count =
                      cat.productCount +
                      products.filter(
                        (p) =>
                          p.category.toLowerCase() === cat.name.toLowerCase()
                      ).length;

                    return (
                      <tr
                        key={cat.id}
                        style={{ borderBottom: `1px solid ${UI.surfaceMuted}` }}
                      >
                        <td
                          style={{
                            padding: '11px 8px',
                            fontWeight: 700,
                            color: UI.text,
                          }}
                        >
                          {cat.name}
                        </td>
                        <td style={{ padding: '11px 8px', color: '#475569' }}>
                          {count}
                        </td>
                        <td
                          style={{
                            padding: '11px 8px',
                            textAlign: 'right',
                            whiteSpace: 'nowrap',
                          }}
                        >
                          <div style={{ display: 'inline-flex', gap: '8px' }}>
                            <button
                              type="button"
                              onClick={() => openEditModal(cat)}
                              style={{
                                backgroundColor: '#eff6ff',
                                border: '1px solid #bfdbfe',
                                borderRadius: '8px',
                                color: '#1d4ed8',
                                fontSize: '11px',
                                fontWeight: 600,
                                cursor: 'pointer',
                                padding: '4px 9px',
                              }}
                            >
                              Edit
                            </button>
                            <button
                              type="button"
                              onClick={() => openDeleteModal(cat)}
                              style={{
                                backgroundColor: '#fef2f2',
                                border: '1px solid #fecaca',
                                borderRadius: '8px',
                                color: '#dc2626',
                                fontSize: '11px',
                                fontWeight: 600,
                                cursor: 'pointer',
                                padding: '4px 9px',
                              }}
                            >
                              Delete
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>

        <div
          style={{
            display: 'flex',
            flexDirection: 'column',
            gap: '12px',
            minWidth: 0,
          }}
        >
          <form
            onSubmit={handleAddSubmit}
            style={{
              backgroundColor: UI.surface,
              border: `1px solid ${UI.border}`,
              borderRadius: '16px',
              padding: '18px',
              display: 'flex',
              flexDirection: 'column',
              gap: '12px',
              boxSizing: 'border-box',
              boxShadow: UI.shadowCard,
            }}
          >
            <div style={{ fontSize: '14px', fontWeight: 700, color: UI.text }}>
              Add category
            </div>

            <div>
              <label
                htmlFor="new-category-name"
                style={{
                  display: 'block',
                  fontSize: '11.5px',
                  fontWeight: 600,
                  color: '#334155',
                  marginBottom: '6px',
                }}
              >
                Category Name
              </label>
              <input
                id="new-category-name"
                type="text"
                value={newCategoryName}
                onClick={handleNameFieldClick}
                onChange={(e) => setNewCategoryName(e.target.value)}
                placeholder="Enter category name"
                style={{
                  width: '100%',
                  boxSizing: 'border-box',
                  padding: '9px 12px',
                  borderRadius: '10px',
                  border: `1px solid ${UI.borderStrong}`,
                  fontSize: '12.5px',
                  color: UI.text,
                  backgroundColor: UI.surfaceMuted,
                }}
              />
            </div>

            <button
              type="submit"
              style={{
                width: '100%',
                background: 'linear-gradient(135deg, #f97316 0%, #ea580c 100%)',
                color: '#ffffff',
                border: 'none',
                borderRadius: '10px',
                padding: '10px 14px',
                fontSize: '12.5px',
                fontWeight: 600,
                cursor: 'pointer',
                boxShadow: '0 6px 16px rgba(234, 88, 12, 0.25)',
              }}
            >
              Add category
            </button>
          </form>

          <div
            style={{
              backgroundColor: UI.surfaceWarm,
              border: `1px solid ${UI.border}`,
              borderRadius: '14px',
              padding: '14px 16px',
              fontSize: '11.5px',
              color: UI.textMuted,
              display: 'flex',
              flexDirection: 'column',
              gap: '4px',
              boxSizing: 'border-box',
            }}
          >
            <div
              style={{ fontWeight: 700, color: UI.text, fontSize: '12.5px' }}
            >
              {restaurantName}
            </div>
          </div>
        </div>
      </div>

      {editingCategory && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Edit Category"
          style={{
            position: 'fixed',
            inset: 0,
            zIndex: 50,
            backgroundColor: 'rgba(15, 23, 42, 0.55)',
            backdropFilter: 'blur(3px)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '16px',
          }}
        >
          <form
            onSubmit={handleEditModalSubmit}
            style={{
              width: '100%',
              maxWidth: '420px',
              boxSizing: 'border-box',
              backgroundColor: UI.surface,
              borderRadius: '16px',
              border: `1px solid ${UI.border}`,
              padding: '22px',
              boxShadow: UI.shadowElevated,
              display: 'flex',
              flexDirection: 'column',
              gap: '12px',
            }}
          >
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
              }}
            >
              <div>
                <h3
                  style={{
                    margin: '2px 0 0',
                    fontSize: '16px',
                    fontWeight: 700,
                    color: UI.text,
                  }}
                >
                  Edit category
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setEditingCategory(null)}
                style={{
                  background: 'transparent',
                  border: 'none',
                  fontSize: '14px',
                  color: UI.textMuted,
                  cursor: 'pointer',
                }}
              >
                ✕
              </button>
            </div>

            <div>
              <label
                htmlFor="edit-category-modal-input"
                style={{
                  display: 'block',
                  fontSize: '12px',
                  fontWeight: 600,
                  color: '#334155',
                  marginBottom: '5px',
                }}
              >
                Category Name
              </label>
              <input
                id="edit-category-modal-input"
                type="text"
                value={editModalInput}
                onChange={(e) => {
                  setEditModalInput(e.target.value);
                  setEditModalError('');
                }}
                placeholder="Enter category name"
                style={{
                  width: '100%',
                  boxSizing: 'border-box',
                  padding: '9px 12px',
                  borderRadius: '10px',
                  border: `1px solid ${UI.borderStrong}`,
                  fontSize: '13px',
                  color: UI.text,
                  backgroundColor: UI.surface,
                }}
              />
            </div>

            {editModalError && (
              <div
                style={{ fontSize: '12px', color: '#dc2626', fontWeight: 500 }}
              >
                {editModalError}
              </div>
            )}

            <div
              style={{
                display: 'flex',
                justifyContent: 'flex-end',
                gap: '8px',
                marginTop: '4px',
              }}
            >
              <button
                type="button"
                onClick={() => setEditingCategory(null)}
                style={{
                  backgroundColor: UI.surface,
                  color: '#334155',
                  border: `1px solid ${UI.borderStrong}`,
                  borderRadius: '10px',
                  padding: '8px 14px',
                  fontSize: '12px',
                  fontWeight: 600,
                  cursor: 'pointer',
                }}
              >
                Cancel
              </button>
              <button
                type="submit"
                style={{
                  backgroundColor: UI.accent,
                  color: '#ffffff',
                  border: 'none',
                  borderRadius: '10px',
                  padding: '8px 16px',
                  fontSize: '12px',
                  fontWeight: 600,
                  cursor: 'pointer',
                }}
              >
                Save changes
              </button>
            </div>
          </form>
        </div>
      )}

      {deletingCategory && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Delete Category Confirmation"
          style={{
            position: 'fixed',
            inset: 0,
            zIndex: 50,
            backgroundColor: 'rgba(15, 23, 42, 0.55)',
            backdropFilter: 'blur(3px)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '16px',
          }}
        >
          <form
            onSubmit={handleMoveAndDeleteSubmit}
            style={{
              width: '100%',
              maxWidth: '460px',
              boxSizing: 'border-box',
              backgroundColor: UI.surface,
              borderRadius: '16px',
              border: `1px solid ${UI.border}`,
              padding: '22px',
              boxShadow: UI.shadowElevated,
              display: 'flex',
              flexDirection: 'column',
              gap: '14px',
            }}
          >
            <div>
              <h3
                style={{
                  margin: '4px 0 2px',
                  fontSize: '18px',
                  fontWeight: 700,
                  color: UI.text,
                }}
              >
                Delete category?
              </h3>
              <div
                style={{ fontSize: '13px', fontWeight: 600, color: '#334155' }}
              >
                {deletingCategory.name}
              </div>
            </div>

            <div
              style={{
                backgroundColor: '#fef2f2',
                border: '1px solid #fecaca',
                borderRadius: '10px',
                padding: '11px 13px',
                display: 'flex',
                flexDirection: 'column',
                gap: '3px',
              }}
            >
              <div
                style={{ fontSize: '12px', fontWeight: 700, color: '#991b1b' }}
              >
                Products in this category
              </div>
              <div
                style={{
                  fontSize: '11.5px',
                  color: '#b91c1c',
                  lineHeight: 1.45,
                }}
              >
                Move all products to another category before deleting. Your
                products and their prices will not be removed.
              </div>
            </div>

            {otherCategoryOptions.length > 0 && (
              <div>
                <label
                  htmlFor="move-products-select"
                  style={{
                    display: 'block',
                    fontSize: '12px',
                    fontWeight: 600,
                    color: '#334155',
                    marginBottom: '5px',
                  }}
                >
                  Move products to
                </label>
                <select
                  id="move-products-select"
                  value={moveTargetCategory}
                  onChange={(e) => setMoveTargetCategory(e.target.value)}
                  style={{
                    width: '100%',
                    boxSizing: 'border-box',
                    padding: '9px 12px',
                    borderRadius: '10px',
                    border: `1px solid ${UI.borderStrong}`,
                    fontSize: '12px',
                    color: UI.text,
                    backgroundColor: UI.surface,
                  }}
                >
                  {otherCategoryOptions.map((c) => (
                    <option key={c.id} value={c.name}>
                      {c.name}
                    </option>
                  ))}
                </select>
              </div>
            )}

            <div
              style={{
                display: 'flex',
                justifyContent: 'flex-end',
                gap: '10px',
                marginTop: '4px',
              }}
            >
              <button
                type="submit"
                style={{
                  backgroundColor: UI.accent,
                  color: '#ffffff',
                  border: 'none',
                  borderRadius: '10px',
                  padding: '9px 16px',
                  fontSize: '12px',
                  fontWeight: 600,
                  cursor: 'pointer',
                }}
              >
                Move &amp; delete category
              </button>

              <button
                type="button"
                onClick={() => setDeletingCategory(null)}
                style={{
                  backgroundColor: UI.surface,
                  color: '#334155',
                  border: `1px solid ${UI.borderStrong}`,
                  borderRadius: '10px',
                  padding: '9px 14px',
                  fontSize: '12px',
                  fontWeight: 600,
                  cursor: 'pointer',
                }}
              >
                Cancel
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}

type AddEditProductSectionProps = {
  mode: 'add' | 'edit';
  product: MenuProduct;
  existingProducts: MenuProduct[];
  categories: string[];
  restaurantName: string;
  city: string;
  kadaiPrefix: string;
  onSelectExistingProductToEdit: (prod: MenuProduct) => void;
  onSaveProduct: (saved: MenuProduct, mode: 'add' | 'edit') => void;
  onDeleteProduct: (id: string) => void;
  onCancel: () => void;
};

function AddEditProductSection({
  mode,
  product,
  existingProducts,
  categories,
  onSelectExistingProductToEdit,
  onSaveProduct,
  onDeleteProduct,
  onCancel,
}: AddEditProductSectionProps) {
  const [name, setName] = useState(mode === 'add' ? '' : product.name);
  const [category, setCategory] = useState(
    product.category || categories[0] || 'Breakfast/Tiffin'
  );
  const [priceInput, setPriceInput] = useState(
    mode === 'add'
      ? ''
      : Number.isFinite(product.price)
      ? product.price.toFixed(2)
      : '0.00'
  );
  const [description, setDescription] = useState(
    mode === 'add' ? '' : product.description
  );
  const [availableForBilling, setAvailableForBilling] = useState(
    product.availableForBilling
  );
  const [formError, setFormError] = useState('');

  useEffect(() => {
    if (mode === 'add') {
      setName('');
      setCategory(categories[0] || 'Breakfast/Tiffin');
      setPriceInput('');
      setDescription('');
      setAvailableForBilling(true);
      setFormError('');
    } else {
      setName(product.name);
      setCategory(product.category || categories[0] || 'Breakfast/Tiffin');
      setPriceInput(
        Number.isFinite(product.price) ? product.price.toFixed(2) : '0.00'
      );
      setDescription(product.description);
      setAvailableForBilling(product.availableForBilling);
      setFormError('');
    }
  }, [mode, product.id]);

  const { basePriceNum, customerPaysNum } = useMemo(() => {
    const parsed = parseFloat(priceInput);
    const base = Number.isNaN(parsed) || parsed < 0 ? 0 : parsed;
    const tax = base * 0.05;
    return {
      basePriceNum: base,
      customerPaysNum: base + tax,
    };
  }, [priceInput]);

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!name.trim()) {
      setFormError('Please enter a product name.');
      return;
    }
    setFormError('');
    onSaveProduct(
      {
        id: mode === 'add' ? `prod-${Date.now()}` : product.id,
        name: name.trim(),
        category,
        price: Number(basePriceNum.toFixed(2)),
        description: description.trim(),
        availableForBilling,
        ordersLabel: product.ordersLabel || '0 orders',
      },
      mode
    );
  };

  const categoryDropdownOptions =
    categories.length > 0
      ? categories
      : ['Breakfast/Tiffin', 'Lunch', 'Dinner'];

  const hasExistingProducts = existingProducts.length > 0;
  const headingTitle =
    mode === 'edit'
      ? 'Edit product'
      : hasExistingProducts
      ? 'Add another product'
      : 'Add your first product';

  return (
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        gap: '16px',
        maxWidth: '820px',
        width: '100%',
        minWidth: 0,
      }}
    >
      <div>
        <div
          style={{
            display: 'flex',
            flexWrap: 'wrap',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: '8px',
          }}
        >
          <div>
            <h2
              style={{
                margin: 0,
                fontSize: '19px',
                fontWeight: 800,
                color: UI.text,
                letterSpacing: '-0.02em',
              }}
            >
              {headingTitle}
            </h2>
            <p
              style={{
                margin: '3px 0 0',
                fontSize: '12px',
                color: UI.textMuted,
              }}
            >
              {mode === 'edit'
                ? 'Update product price, category, or POS billing visibility.'
                : hasExistingProducts
                ? `You already have ${existingProducts.length} item${
                    existingProducts.length > 1 ? 's' : ''
                  } in your menu. Add another item alongside them.`
                : 'No products added yet — create your first menu item to start billing.'}
            </p>
          </div>
          <button
            type="button"
            onClick={onCancel}
            style={{
              backgroundColor: UI.surface,
              color: '#334155',
              border: `1px solid ${UI.border}`,
              borderRadius: '10px',
              padding: '6px 12px',
              fontSize: '12px',
              fontWeight: 600,
              cursor: 'pointer',
            }}
          >
            ← Back
          </button>
        </div>

        <div
          style={{
            marginTop: '6px',
            display: 'flex',
            flexWrap: 'wrap',
            alignItems: 'center',
            gap: '6px',
            fontSize: '12px',
            color: UI.textMuted,
          }}
        >
          <span>Products</span>
          <span>/</span>
          <span style={{ color: '#334155', fontWeight: 600 }}>
            {name.trim() ||
              (mode === 'add' ? 'New product' : 'Untitled product')}
          </span>
        </div>
      </div>

      {hasExistingProducts && (
        <div
          style={{
            backgroundColor: UI.surface,
            border: `1px solid ${UI.border}`,
            borderRadius: '16px',
            padding: '15px 17px',
            display: 'flex',
            flexDirection: 'column',
            gap: '10px',
            boxSizing: 'border-box',
            boxShadow: UI.shadowCard,
          }}
        >
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              gap: '8px',
              flexWrap: 'wrap',
            }}
          >
            <span
              style={{ fontSize: '12.5px', fontWeight: 700, color: UI.text }}
            >
              Already in your menu ({existingProducts.length})
            </span>
            <span style={{ fontSize: '11px', color: UI.textMuted }}>
              Click an item to edit it instead
            </span>
          </div>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
            {existingProducts.map((item) => {
              const isSelected = mode === 'edit' && product.id === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onSelectExistingProductToEdit(item)}
                  style={{
                    backgroundColor: isSelected
                      ? UI.accentSoft
                      : UI.surfaceMuted,
                    color: UI.text,
                    border: isSelected
                      ? `1.5px solid ${UI.accent}`
                      : `1px solid ${UI.border}`,
                    borderRadius: '10px',
                    padding: '6px 12px',
                    fontSize: '11.5px',
                    fontWeight: 600,
                    cursor: 'pointer',
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '6px',
                  }}
                >
                  <span>{item.name}</span>
                  <span style={{ color: UI.accent, fontWeight: 700 }}>
                    ₹{item.price.toFixed(2)}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      )}

      <form
        onSubmit={handleSubmit}
        style={{
          backgroundColor: UI.surface,
          border: `1px solid ${UI.border}`,
          borderRadius: '16px',
          padding: '20px',
          display: 'flex',
          flexDirection: 'column',
          gap: '14px',
          boxSizing: 'border-box',
          boxShadow: UI.shadowCard,
        }}
      >
        <div
          style={{
            fontSize: '14px',
            fontWeight: 700,
            color: UI.text,
            paddingBottom: '10px',
            borderBottom: `1px solid ${UI.surfaceMuted}`,
          }}
        >
          Product details
        </div>

        <div>
          <label
            htmlFor="product-name-input"
            style={{
              display: 'block',
              fontSize: '12px',
              fontWeight: 600,
              color: '#334155',
              marginBottom: '5px',
            }}
          >
            Product name
          </label>
          <input
            id="product-name-input"
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Enter name of the product"
            style={{
              width: '100%',
              boxSizing: 'border-box',
              padding: '9px 12px',
              borderRadius: '10px',
              border: `1px solid ${UI.borderStrong}`,
              fontSize: '13px',
              color: UI.text,
              backgroundColor: UI.surfaceMuted,
            }}
          />
        </div>

        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(170px, 1fr))',
            gap: '12px',
            minWidth: 0,
          }}
        >
          <div style={{ minWidth: 0 }}>
            <label
              htmlFor="product-category-select"
              style={{
                display: 'block',
                fontSize: '12px',
                fontWeight: 600,
                color: '#334155',
                marginBottom: '5px',
              }}
            >
              Category
            </label>
            <select
              id="product-category-select"
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              style={{
                width: '100%',
                boxSizing: 'border-box',
                padding: '9px 12px',
                borderRadius: '10px',
                border: `1px solid ${UI.borderStrong}`,
                fontSize: '13px',
                color: UI.text,
                backgroundColor: UI.surfaceMuted,
              }}
            >
              {categoryDropdownOptions.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
          </div>

          <div style={{ minWidth: 0 }}>
            <label
              htmlFor="product-price-input"
              style={{
                display: 'block',
                fontSize: '12px',
                fontWeight: 600,
                color: '#334155',
                marginBottom: '5px',
              }}
            >
              Price (₹)
            </label>
            <input
              id="product-price-input"
              type="number"
              step="0.01"
              min="0"
              value={priceInput}
              onChange={(e) => setPriceInput(e.target.value)}
              placeholder="0.00"
              style={{
                width: '100%',
                boxSizing: 'border-box',
                padding: '9px 12px',
                borderRadius: '10px',
                border: `1px solid ${UI.borderStrong}`,
                fontSize: '13px',
                color: UI.text,
                backgroundColor: UI.surfaceMuted,
              }}
            />
          </div>
        </div>

        <div>
          <label
            htmlFor="product-desc-input"
            style={{
              display: 'block',
              fontSize: '12px',
              fontWeight: 600,
              color: '#334155',
              marginBottom: '5px',
            }}
          >
            Description (optional)
          </label>
          <textarea
            id="product-desc-input"
            rows={3}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Crisp dosa, roasted with pure ghee. Served with chutney & sambar."
            style={{
              width: '100%',
              boxSizing: 'border-box',
              padding: '9px 12px',
              borderRadius: '10px',
              border: `1px solid ${UI.borderStrong}`,
              fontSize: '13px',
              color: UI.text,
              backgroundColor: UI.surfaceMuted,
              resize: 'vertical',
            }}
          />
        </div>

        <label
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            gap: '12px',
            padding: '12px 14px',
            borderRadius: '12px',
            backgroundColor: UI.surfaceWarm,
            border: `1px solid ${UI.border}`,
            cursor: 'pointer',
          }}
        >
          <div>
            <div style={{ fontSize: '13px', fontWeight: 700, color: UI.text }}>
              Available for billing
            </div>
            <div style={{ fontSize: '11px', color: UI.textMuted }}>
              Show this product in your POS menu
            </div>
          </div>
          <input
            type="checkbox"
            checked={availableForBilling}
            onChange={(e) => setAvailableForBilling(e.target.checked)}
            style={{
              width: '16px',
              height: '16px',
              accentColor: UI.accent,
              cursor: 'pointer',
              flexShrink: 0,
            }}
          />
        </label>

        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            gap: '12px',
            padding: '13px 15px',
            borderRadius: '12px',
            backgroundColor: UI.surfaceMuted,
            border: `1px solid ${UI.border}`,
          }}
        >
          <div>
            <div
              style={{
                fontSize: '10.5px',
                fontWeight: 700,
                color: UI.textMuted,
                textTransform: 'uppercase',
                letterSpacing: '0.04em',
              }}
            >
              Price preview
            </div>
            <div
              style={{ fontSize: '12px', color: '#475569', marginTop: '3px' }}
            >
              Base price:{' '}
              <strong style={{ color: UI.text, whiteSpace: 'nowrap' }}>
                ₹{basePriceNum.toFixed(2)}
              </strong>
            </div>
          </div>

          <div style={{ textAlign: 'right', flexShrink: 0 }}>
            <div style={{ fontSize: '11px', color: UI.textMuted }}>
              Customer pays
            </div>
            <div
              style={{
                fontSize: '17px',
                fontWeight: 800,
                color: UI.text,
                marginTop: '2px',
                whiteSpace: 'nowrap',
              }}
            >
              ₹{customerPaysNum.toFixed(2)}
            </div>
          </div>
        </div>

        {formError && (
          <p
            style={{
              margin: 0,
              fontSize: '12px',
              color: '#b91c1c',
              fontWeight: 500,
            }}
          >
            {formError}
          </p>
        )}

        <div
          style={{
            display: 'flex',
            flexWrap: 'wrap',
            justifyContent: 'space-between',
            alignItems: 'center',
            gap: '10px',
            paddingTop: '4px',
          }}
        >
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '10px',
              flexWrap: 'wrap',
            }}
          >
            <button
              type="submit"
              style={{
                background: 'linear-gradient(135deg, #f97316 0%, #ea580c 100%)',
                color: '#ffffff',
                border: 'none',
                borderRadius: '10px',
                padding: '10px 18px',
                fontSize: '12.5px',
                fontWeight: 600,
                cursor: 'pointer',
                boxShadow: '0 6px 16px rgba(234, 88, 12, 0.25)',
              }}
            >
              {hasExistingProducts && mode === 'add'
                ? 'Save & add product'
                : 'Save product'}
            </button>

            <button
              type="button"
              onClick={onCancel}
              style={{
                backgroundColor: UI.surface,
                color: '#334155',
                border: `1px solid ${UI.borderStrong}`,
                borderRadius: '10px',
                padding: '10px 16px',
                fontSize: '12.5px',
                fontWeight: 600,
                cursor: 'pointer',
              }}
            >
              Cancel
            </button>
          </div>

          {mode === 'edit' && (
            <button
              type="button"
              onClick={() => onDeleteProduct(product.id)}
              style={{
                backgroundColor: '#fef2f2',
                color: '#dc2626',
                border: '1px solid #fecaca',
                borderRadius: '10px',
                padding: '9px 14px',
                fontSize: '12px',
                fontWeight: 600,
                cursor: 'pointer',
              }}
            >
              Delete product
            </button>
          )}
        </div>
      </form>
    </div>
  );
}

type BillSuccessViewProps = {
  transaction: TransactionRow;
  kadaiPrefix: string;
  onViewInvoice: (txn: TransactionRow) => void;
  onStartNewOrder: () => void;
};

function BillSuccessView({
  transaction,
  kadaiPrefix,
  onViewInvoice,
  onStartNewOrder,
}: BillSuccessViewProps) {
  const billNo = `#${kadaiPrefix}-${transaction.orderNum}`;

  return (
    <div
      style={{
        maxWidth: '540px',
        margin: '12px auto',
        width: '100%',
        minWidth: 0,
        boxSizing: 'border-box',
      }}
    >
      <div
        style={{
          backgroundColor: UI.surface,
          border: `1px solid ${UI.border}`,
          borderRadius: '18px',
          padding: '26px 22px',
          textAlign: 'center',
          boxShadow: UI.shadowElevated,
          boxSizing: 'border-box',
        }}
      >
        <div
          style={{
            width: '48px',
            height: '48px',
            borderRadius: '999px',
            backgroundColor: '#ecfdf5',
            border: '1px solid #a7f3d0',
            color: '#047857',
            display: 'inline-flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontSize: '20px',
            fontWeight: 700,
            marginTop: '4px',
          }}
        >
          ✓
        </div>

        <h2
          style={{
            margin: '12px 0 4px',
            fontSize: '21px',
            fontWeight: 800,
            color: UI.text,
          }}
        >
          Bill generated
        </h2>
        <p style={{ margin: 0, fontSize: '12px', color: UI.textMuted }}>
          Bill {billNo} • {transaction.orderType}
        </p>

        <div
          style={{
            fontSize: '30px',
            fontWeight: 800,
            color: UI.text,
            margin: '16px 0',
            whiteSpace: 'nowrap',
          }}
        >
          ₹{transaction.amount.toFixed(2)}
        </div>

        <div
          style={{
            backgroundColor: UI.surfaceMuted,
            border: `1px solid ${UI.border}`,
            borderRadius: '12px',
            padding: '13px',
            textAlign: 'left',
            fontSize: '12px',
            color: '#475569',
            marginBottom: '18px',
            overflowWrap: 'anywhere',
          }}
        >
          <div>
            <strong>Items:</strong> {transaction.items}
          </div>
          <div style={{ marginTop: '4px' }}>
            <strong>Order type:</strong> {transaction.orderType}
          </div>
        </div>

        <div
          style={{
            display: 'flex',
            justifyContent: 'center',
            gap: '10px',
            flexWrap: 'wrap',
          }}
        >
          <button
            type="button"
            onClick={() => onViewInvoice(transaction)}
            style={{
              background: 'linear-gradient(135deg, #f97316 0%, #ea580c 100%)',
              color: '#ffffff',
              border: 'none',
              borderRadius: '10px',
              padding: '10px 18px',
              fontSize: '12.5px',
              fontWeight: 600,
              cursor: 'pointer',
              boxShadow: '0 6px 16px rgba(234, 88, 12, 0.25)',
            }}
          >
            View invoice &amp; receipt →
          </button>

          <button
            type="button"
            onClick={onStartNewOrder}
            style={{
              backgroundColor: UI.surface,
              color: '#334155',
              border: `1px solid ${UI.borderStrong}`,
              borderRadius: '10px',
              padding: '10px 16px',
              fontSize: '12.5px',
              fontWeight: 600,
              cursor: 'pointer',
            }}
          >
            New order
          </button>
        </div>
      </div>
    </div>
  );
}

type OrderHistoryViewProps = {
  transactions: TransactionRow[];
  kadaiPrefix: string;
  onSelectOrderInvoice: (txn: TransactionRow) => void;
  onGoToPos: () => void;
};

function OrderHistoryView({
  transactions,
  kadaiPrefix,
  onSelectOrderInvoice,
  onGoToPos,
}: OrderHistoryViewProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [orderTypeFilter, setOrderTypeFilter] = useState<
    'All' | OrderTypeOption
  >('All');
  const [exportNotice, setExportNotice] = useState('');

  const dineInCount = transactions.filter(
    (t) => t.orderType === 'Dine-in'
  ).length;
  const takeawayCount = transactions.filter(
    (t) => t.orderType === 'Takeaway'
  ).length;

  const filtered = useMemo(() => {
    return transactions.filter((txn) => {
      const code = `#${kadaiPrefix}-${txn.orderNum}`.toLowerCase();
      const altCode = `${kadaiPrefix}-${txn.orderNum}`.toLowerCase();
      const q = searchQuery.trim().toLowerCase();
      const matchesSearch =
        !q ||
        code.includes(q) ||
        altCode.includes(q) ||
        String(txn.orderNum).includes(q) ||
        txn.items.toLowerCase().includes(q);
      const matchesType =
        orderTypeFilter === 'All' || txn.orderType === orderTypeFilter;
      return matchesSearch && matchesType;
    });
  }, [transactions, kadaiPrefix, searchQuery, orderTypeFilter]);

  const handleExportCsv = () => {
    const header = 'Bill Number,Order Type,Amount,Items';
    const rows = filtered.map(
      (t) =>
        `#${kadaiPrefix}-${t.orderNum},${t.orderType},${
          t.amount
        },"${t.items.replace(/"/g, '""')}"`
    );
    const csvContent = [header, ...rows].join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute(
      'download',
      `${kadaiPrefix.toLowerCase()}-order-history.csv`
    );
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    setExportNotice(`Exported ${filtered.length} orders to CSV.`);
  };

  return (
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        gap: '16px',
        width: '100%',
        minWidth: 0,
      }}
    >
      <div
        style={{
          display: 'flex',
          flexWrap: 'wrap',
          justifyContent: 'space-between',
          alignItems: 'center',
          gap: '10px',
        }}
      >
        <div>
          <h2
            style={{
              margin: '2px 0 0',
              fontSize: '19px',
              fontWeight: 800,
              color: UI.text,
              letterSpacing: '-0.02em',
            }}
          >
            Order history
          </h2>
        </div>

        <button
          type="button"
          onClick={handleExportCsv}
          style={{
            backgroundColor: UI.surface,
            color: UI.text,
            border: `1px solid ${UI.border}`,
            borderRadius: '10px',
            padding: '8px 14px',
            fontSize: '12px',
            fontWeight: 600,
            cursor: 'pointer',
            boxShadow: '0 2px 6px rgba(15, 23, 42, 0.04)',
          }}
        >
          ↓ Export CSV
        </button>
      </div>

      {exportNotice && (
        <div
          style={{
            backgroundColor: '#ecfdf5',
            border: '1px solid #a7f3d0',
            color: '#047857',
            borderRadius: '12px',
            padding: '9px 14px',
            fontSize: '12px',
            fontWeight: 600,
          }}
        >
          {exportNotice}
        </div>
      )}

      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(130px, 1fr))',
          gap: '12px',
          minWidth: 0,
        }}
      >
        <div
          style={{
            backgroundColor: UI.surface,
            border: `1px solid ${UI.border}`,
            borderRadius: '14px',
            padding: '15px',
            minWidth: 0,
            boxShadow: UI.shadowCard,
          }}
        >
          <div style={{ fontSize: '11px', color: UI.textMuted }}>Dine-in</div>
          <div
            style={{
              fontSize: '19px',
              fontWeight: 800,
              color: UI.text,
              marginTop: '4px',
            }}
          >
            {dineInCount} orders
          </div>
        </div>

        <div
          style={{
            backgroundColor: UI.surface,
            border: `1px solid ${UI.border}`,
            borderRadius: '14px',
            padding: '15px',
            minWidth: 0,
            boxShadow: UI.shadowCard,
          }}
        >
          <div style={{ fontSize: '11px', color: UI.textMuted }}>Takeaway</div>
          <div
            style={{
              fontSize: '19px',
              fontWeight: 800,
              color: UI.text,
              marginTop: '4px',
            }}
          >
            {takeawayCount} orders
          </div>
        </div>
      </div>

      <div
        style={{
          backgroundColor: UI.surface,
          border: `1px solid ${UI.border}`,
          borderRadius: '14px',
          padding: '14px',
          display: 'flex',
          flexWrap: 'wrap',
          justifyContent: 'space-between',
          alignItems: 'center',
          gap: '10px',
          boxSizing: 'border-box',
          boxShadow: UI.shadowCard,
        }}
      >
        <div
          style={{
            display: 'flex',
            flexWrap: 'wrap',
            gap: '10px',
            alignItems: 'center',
          }}
        >
          <label
            style={{ fontSize: '11.5px', color: '#475569', fontWeight: 600 }}
          >
            Order type:{' '}
            <select
              value={orderTypeFilter}
              onChange={(e) =>
                setOrderTypeFilter(e.target.value as 'All' | OrderTypeOption)
              }
              style={{
                padding: '6px 10px',
                borderRadius: '8px',
                border: `1px solid ${UI.borderStrong}`,
                fontSize: '11.5px',
                color: UI.text,
                backgroundColor: UI.surfaceMuted,
              }}
            >
              <option value="All">All</option>
              <option value="Dine-in">Dine-in</option>
              <option value="Takeaway">Takeaway</option>
            </select>
          </label>
        </div>

        <input
          type="text"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          placeholder={`Search bill (e.g. #${kadaiPrefix}-1001)`}
          style={{
            padding: '7px 12px',
            borderRadius: '8px',
            border: `1px solid ${UI.borderStrong}`,
            fontSize: '12px',
            color: UI.text,
            backgroundColor: UI.surfaceMuted,
            minWidth: '170px',
            maxWidth: '100%',
            boxSizing: 'border-box',
          }}
        />
      </div>

      <div
        style={{
          backgroundColor: UI.surface,
          border: `1px solid ${UI.border}`,
          borderRadius: '16px',
          padding: '16px',
          overflowX: 'auto',
          boxSizing: 'border-box',
          boxShadow: UI.shadowCard,
        }}
      >
        {filtered.length === 0 ? (
          <div style={{ padding: '32px 16px', textAlign: 'center' }}>
            <div style={{ fontSize: '14px', fontWeight: 700, color: UI.text }}>
              No recorded orders yet
            </div>
            <p
              style={{
                margin: '6px auto 14px',
                maxWidth: '340px',
                fontSize: '12px',
                color: UI.textMuted,
              }}
            >
              Only bills you generate in POS Billing appear here.
            </p>
            <button
              type="button"
              onClick={onGoToPos}
              style={{
                background: 'linear-gradient(135deg, #f97316 0%, #ea580c 100%)',
                color: '#ffffff',
                border: 'none',
                borderRadius: '10px',
                padding: '9px 16px',
                fontSize: '12px',
                fontWeight: 600,
                cursor: 'pointer',
              }}
            >
              Go to POS Billing →
            </button>
          </div>
        ) : (
          <table
            style={{
              width: '100%',
              borderCollapse: 'collapse',
              fontSize: '12.5px',
              textAlign: 'left',
              minWidth: '380px',
            }}
          >
            <thead>
              <tr
                style={{
                  borderBottom: `1px solid ${UI.border}`,
                  color: UI.textMuted,
                }}
              >
                <th style={{ padding: '9px 8px', fontWeight: 600 }}>Bill #</th>
                <th style={{ padding: '9px 8px', fontWeight: 600 }}>
                  Order Type
                </th>
                <th style={{ padding: '9px 8px', fontWeight: 600 }}>Total</th>
                <th
                  style={{
                    padding: '9px 8px',
                    fontWeight: 600,
                    textAlign: 'right',
                  }}
                >
                  Action
                </th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((txn) => (
                <tr
                  key={txn.orderNum}
                  style={{ borderBottom: `1px solid ${UI.surfaceMuted}` }}
                >
                  <td
                    style={{
                      padding: '11px 8px',
                      fontWeight: 700,
                      color: UI.text,
                      whiteSpace: 'nowrap',
                    }}
                  >
                    #{kadaiPrefix}-{txn.orderNum}
                  </td>
                  <td style={{ padding: '11px 8px', color: '#475569' }}>
                    {txn.orderType}
                  </td>
                  <td
                    style={{
                      padding: '11px 8px',
                      fontWeight: 700,
                      color: UI.text,
                      whiteSpace: 'nowrap',
                    }}
                  >
                    ₹{txn.amount.toFixed(2)}
                  </td>
                  <td
                    style={{
                      padding: '11px 8px',
                      textAlign: 'right',
                      whiteSpace: 'nowrap',
                    }}
                  >
                    <button
                      type="button"
                      onClick={() => onSelectOrderInvoice(txn)}
                      style={{
                        backgroundColor: UI.accentSoft,
                        border: `1px solid ${UI.accentBorder}`,
                        borderRadius: '8px',
                        color: UI.accent,
                        fontSize: '11.5px',
                        fontWeight: 600,
                        cursor: 'pointer',
                        padding: '4px 10px',
                      }}
                    >
                      View →
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}

type OrderDetailsInvoiceViewProps = {
  transaction: TransactionRow;
  kadaiPrefix: string;
  restaurantName: string;
  city: string;
  isTabletView: boolean;
  onBackToHistory: () => void;
};

function OrderDetailsInvoiceView({
  transaction,
  kadaiPrefix,
  restaurantName,
  isTabletView,
  onBackToHistory,
}: OrderDetailsInvoiceViewProps) {
  const [thermal80mm, setThermal80mm] = useState(false);
  const billCode = `#${kadaiPrefix}-${transaction.orderNum}`;

  return (
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        gap: '16px',
        width: '100%',
        maxWidth: '100%',
        minWidth: 0,
        boxSizing: 'border-box',
      }}
    >
      <div
        style={{
          display: 'flex',
          flexWrap: 'wrap',
          justifyContent: 'space-between',
          alignItems: 'center',
          gap: '10px',
          minWidth: 0,
        }}
      >
        <div style={{ minWidth: 0 }}>
          <h2
            style={{
              margin: '2px 0 0',
              fontSize: '19px',
              fontWeight: 800,
              color: UI.text,
            }}
          >
            {thermal80mm
              ? '80 mm thermal receipt preview'
              : 'Order details & invoice'}
          </h2>
          <div
            style={{
              fontSize: '11.5px',
              color: UI.textMuted,
              marginTop: '2px',
            }}
          >
            Order history / {billCode}
          </div>
        </div>

        <div
          style={{
            display: 'flex',
            gap: '8px',
            flexWrap: 'wrap',
            flexShrink: 0,
          }}
        >
          <button
            type="button"
            onClick={() => setThermal80mm((prev) => !prev)}
            style={{
              backgroundColor: thermal80mm ? '#0f172a' : UI.surface,
              color: thermal80mm ? '#ffffff' : '#334155',
              border: `1px solid ${UI.borderStrong}`,
              borderRadius: '10px',
              padding: '8px 12px',
              fontSize: '12px',
              fontWeight: 600,
              cursor: 'pointer',
            }}
          >
            {thermal80mm ? '80 mm Preview: ON' : '80 mm Preview'}
          </button>

          <button
            type="button"
            onClick={() => window.print()}
            style={{
              background: 'linear-gradient(135deg, #f97316 0%, #ea580c 100%)',
              color: '#ffffff',
              border: 'none',
              borderRadius: '10px',
              padding: '8px 14px',
              fontSize: '12px',
              fontWeight: 600,
              cursor: 'pointer',
            }}
          >
            Print receipt
          </button>
        </div>
      </div>

      <div
        style={{
          display: 'grid',
          gridTemplateColumns: isTabletView
            ? 'minmax(0, 1fr)'
            : thermal80mm
            ? 'minmax(0, 320px) minmax(0, 1fr)'
            : 'minmax(0, 1.35fr) minmax(260px, 0.85fr)',
          gap: '18px',
          alignItems: 'start',
          width: '100%',
          minWidth: 0,
        }}
      >
        <div
          style={{
            width: '100%',
            maxWidth: thermal80mm ? '300px' : '100%',
            minWidth: 0,
            boxSizing: 'border-box',
            overflow: 'hidden',
            fontFamily: thermal80mm
              ? 'monospace, Inter, sans-serif'
              : 'inherit',
            backgroundColor: UI.surface,
            border: thermal80mm
              ? '2px dashed #94a3b8'
              : `1px solid ${UI.border}`,
            borderRadius: thermal80mm ? '10px' : '16px',
            padding: thermal80mm ? '14px 12px' : '22px',
            display: 'flex',
            flexDirection: 'column',
            gap: '14px',
            boxShadow: UI.shadowCard,
          }}
        >
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'flex-start',
              gap: '12px',
              paddingBottom: '12px',
              borderBottom: `1px solid ${UI.border}`,
              minWidth: 0,
            }}
          >
            <div style={{ minWidth: 0, flex: 1 }}>
              <div
                style={{
                  fontSize: '14px',
                  fontWeight: 800,
                  color: UI.text,
                  letterSpacing: '0.03em',
                  overflowWrap: 'anywhere',
                }}
              >
                {restaurantName.toUpperCase()}
              </div>
              <div
                style={{
                  fontSize: '11.5px',
                  color: UI.textMuted,
                  marginTop: '3px',
                }}
              >
                {transaction.orderType}
              </div>
            </div>

            <div style={{ textAlign: 'right', flexShrink: 0 }}>
              <div
                style={{
                  fontSize: '10px',
                  fontWeight: 700,
                  color: UI.textMuted,
                  textTransform: 'uppercase',
                  whiteSpace: 'nowrap',
                }}
              >
                {thermal80mm ? '80MM RECEIPT' : 'BILL RECEIPT'}
              </div>
              <div
                style={{
                  fontSize: '15px',
                  fontWeight: 800,
                  color: UI.text,
                  marginTop: '2px',
                  whiteSpace: 'nowrap',
                }}
              >
                {billCode}
              </div>
              <div
                style={{
                  fontSize: '10.5px',
                  color: UI.textMuted,
                  marginTop: '2px',
                  whiteSpace: 'nowrap',
                }}
              >
                {transaction.dateTimeLabel}
              </div>
            </div>
          </div>

          <div style={{ width: '100%', overflowX: 'auto', minWidth: 0 }}>
            <table
              style={{
                width: '100%',
                borderCollapse: 'collapse',
                fontSize: '12px',
                textAlign: 'left',
              }}
            >
              <thead>
                <tr
                  style={{
                    borderBottom: `1px solid ${UI.border}`,
                    color: UI.textMuted,
                    fontSize: '11px',
                  }}
                >
                  <th style={{ padding: '7px 4px', fontWeight: 600 }}>ITEM</th>
                  <th
                    style={{
                      padding: '7px 4px',
                      fontWeight: 600,
                      textAlign: 'right',
                    }}
                  >
                    QTY
                  </th>
                  <th
                    style={{
                      padding: '7px 4px',
                      fontWeight: 600,
                      textAlign: 'right',
                    }}
                  >
                    RATE
                  </th>
                  <th
                    style={{
                      padding: '7px 4px',
                      fontWeight: 600,
                      textAlign: 'right',
                    }}
                  >
                    AMT
                  </th>
                </tr>
              </thead>
              <tbody>
                {transaction.lineItems.map((line, idx) => (
                  <tr
                    key={`${line.name}-${idx}`}
                    style={{ borderBottom: `1px solid ${UI.surfaceMuted}` }}
                  >
                    <td
                      style={{
                        padding: '8px 4px',
                        fontWeight: 600,
                        color: UI.text,
                        overflowWrap: 'anywhere',
                      }}
                    >
                      {line.name}
                    </td>
                    <td
                      style={{
                        padding: '8px 4px',
                        textAlign: 'right',
                        color: '#475569',
                      }}
                    >
                      {line.qty}
                    </td>
                    <td
                      style={{
                        padding: '8px 4px',
                        textAlign: 'right',
                        color: '#475569',
                        whiteSpace: 'nowrap',
                      }}
                    >
                      {line.rate.toFixed(2)}
                    </td>
                    <td
                      style={{
                        padding: '8px 4px',
                        textAlign: 'right',
                        fontWeight: 600,
                        color: UI.text,
                        whiteSpace: 'nowrap',
                      }}
                    >
                      {line.amount.toFixed(2)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div
            style={{
              marginLeft: 'auto',
              width: '100%',
              maxWidth: '240px',
              display: 'flex',
              flexDirection: 'column',
              gap: '6px',
              fontSize: '12px',
              paddingTop: '6px',
              boxSizing: 'border-box',
            }}
          >
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                gap: '10px',
                color: UI.textMuted,
              }}
            >
              <span>Subtotal</span>
              <span style={{ whiteSpace: 'nowrap' }}>
                ₹{transaction.subtotal.toFixed(2)}
              </span>
            </div>
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                gap: '10px',
                color: UI.textMuted,
              }}
            >
              <span>Discount</span>
              <span style={{ whiteSpace: 'nowrap' }}>
                ₹{transaction.discount.toFixed(2)}
              </span>
            </div>
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                gap: '10px',
                borderTop: `1px solid ${UI.border}`,
                paddingTop: '8px',
                fontSize: '15px',
                fontWeight: 800,
                color: UI.text,
              }}
            >
              <span>Total</span>
              <span style={{ whiteSpace: 'nowrap' }}>
                ₹{transaction.amount.toFixed(2)}
              </span>
            </div>
          </div>

          <div
            style={{
              borderTop: `1px dashed ${UI.borderStrong}`,
              paddingTop: '12px',
              fontSize: '11px',
              color: UI.textMuted,
              textAlign: 'center',
            }}
          >
            Thank you for dining with us. Visit again!
          </div>
        </div>

        <div
          style={{
            width: '100%',
            minWidth: 0,
            boxSizing: 'border-box',
            backgroundColor: UI.surface,
            border: `1px solid ${UI.border}`,
            borderRadius: '16px',
            padding: '18px',
            display: 'flex',
            flexDirection: 'column',
            gap: '10px',
            fontSize: '12px',
            boxShadow: UI.shadowCard,
          }}
        >
          <div
            style={{
              fontSize: '14px',
              fontWeight: 700,
              color: UI.text,
              marginBottom: '2px',
              textAlign: 'center',
            }}
          >
            Order summary
          </div>

          {[
            ['Bill number', billCode],
            ['Order type', transaction.orderType],
            [
              'Items',
              String(transaction.lineItems.reduce((s, l) => s + l.qty, 0)),
            ],
            ['Customer', transaction.customer],
          ].map(([label, val]) => (
            <div
              key={label}
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                gap: '12px',
                paddingBottom: '8px',
                borderBottom: `1px solid ${UI.surfaceMuted}`,
                minWidth: 0,
              }}
            >
              <span style={{ color: UI.textMuted, flexShrink: 0 }}>
                {label}
              </span>
              <span
                style={{
                  fontWeight: 600,
                  textAlign: 'right',
                  overflowWrap: 'anywhere',
                  color: UI.text,
                }}
              >
                {val}
              </span>
            </div>
          ))}

          <button
            type="button"
            onClick={onBackToHistory}
            style={{
              width: '100%',
              marginTop: '4px',
              backgroundColor: UI.surface,
              color: '#334155',
              border: `1px solid ${UI.borderStrong}`,
              borderRadius: '10px',
              padding: '9px 12px',
              fontSize: '12px',
              fontWeight: 600,
              cursor: 'pointer',
            }}
          >
            ← Back to order history
          </button>
        </div>
      </div>
    </div>
  );
}

type ExportLocalDataViewProps = {
  transactions: TransactionRow[];
  products: MenuProduct[];
  categories: CategoryItem[];
  kadaiPrefix: string;
  onBackToPos: () => void;
  onConfirmLocalAction: (msg: string) => void;
};

function ExportLocalDataView({
  transactions,
  products,
  categories,
  kadaiPrefix,
  onBackToPos,
  onConfirmLocalAction,
}: ExportLocalDataViewProps) {
  const [exportedStatus, setExportedStatus] = useState('');

  const handleDownloadJson = () => {
    const payload = {
      exportedAt: new Date().toISOString(),
      workspace: 'local-device',
      categories,
      products,
      transactions,
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], {
      type: 'application/json;charset=utf-8;',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${kadaiPrefix.toLowerCase()}-local-backup.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    setExportedStatus('Exported local JSON snapshot.');
    onConfirmLocalAction(
      'Local JSON snapshot saved & exported from this device.'
    );
  };

  return (
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        gap: '16px',
        maxWidth: '680px',
        width: '100%',
        minWidth: 0,
      }}
    >
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: '8px',
        }}
      >
        <div>
          <h2
            style={{
              margin: '2px 0 0',
              fontSize: '19px',
              fontWeight: 800,
              color: UI.text,
            }}
          >
            Export local workspace data
          </h2>
        </div>

        <button
          type="button"
          onClick={onBackToPos}
          style={{
            backgroundColor: UI.surface,
            color: '#334155',
            border: `1px solid ${UI.border}`,
            borderRadius: '10px',
            padding: '7px 13px',
            fontSize: '12px',
            fontWeight: 600,
            cursor: 'pointer',
          }}
        >
          ← Back
        </button>
      </div>

      <div
        style={{
          backgroundColor: UI.surface,
          border: `1px solid ${UI.border}`,
          borderRadius: '16px',
          padding: '18px',
          display: 'flex',
          flexDirection: 'column',
          gap: '12px',
          boxSizing: 'border-box',
          boxShadow: UI.shadowCard,
        }}
      >
        <div style={{ fontSize: '13.5px', fontWeight: 700, color: UI.text }}>
          Local records ready on this device
        </div>
        <div style={{ fontSize: '12px', color: '#475569' }}>
          • Categories: <strong>{categories.length}</strong> · Menu items:{' '}
          <strong>{products.length}</strong> · Recorded orders:{' '}
          <strong>{transactions.length}</strong>
        </div>
        <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
          <button
            type="button"
            onClick={handleDownloadJson}
            style={{
              background: 'linear-gradient(135deg, #f97316 0%, #ea580c 100%)',
              color: '#ffffff',
              border: 'none',
              borderRadius: '10px',
              padding: '9px 16px',
              fontSize: '12px',
              fontWeight: 600,
              cursor: 'pointer',
            }}
          >
            ↓ Export JSON Backup
          </button>
        </div>

        {exportedStatus && (
          <div style={{ fontSize: '12px', color: '#047857', fontWeight: 600 }}>
            {exportedStatus}
          </div>
        )}
      </div>
    </div>
  );
}

type SalesReportsViewProps = {
  transactions: TransactionRow[];
  kadaiPrefix: string;
};

function SalesReportsView({
  transactions,
  kadaiPrefix,
}: SalesReportsViewProps) {
  const [rangeFilter, setRangeFilter] = useState<
    'Today' | 'This Week' | 'This Month'
  >('Today');
  const [syncMessage, setSyncMessage] = useState('');

  const grossSales = transactions.reduce((sum, t) => sum + t.amount, 0);
  const dineInSales = transactions
    .filter((t) => t.orderType === 'Dine-in')
    .reduce((sum, t) => sum + t.amount, 0);
  const takeawaySales = transactions
    .filter((t) => t.orderType === 'Takeaway')
    .reduce((sum, t) => sum + t.amount, 0);

  const exportSalesReportCsv = () => {
    const header = 'Bill,Order Type,Amount';
    const body = transactions.map(
      (t) => `#${kadaiPrefix}-${t.orderNum},${t.orderType},${t.amount}`
    );
    const blob = new Blob([[header, ...body].join('\n')], {
      type: 'text/csv;charset=utf-8;',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${kadaiPrefix.toLowerCase()}-sales-report.csv`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    setSyncMessage(`Exported sales report (${rangeFilter}).`);
  };

  return (
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        gap: '16px',
        width: '100%',
        minWidth: 0,
      }}
    >
      <div
        style={{
          display: 'flex',
          flexWrap: 'wrap',
          justifyContent: 'space-between',
          alignItems: 'center',
          gap: '10px',
        }}
      >
        <div>
          <h2
            style={{
              margin: '2px 0 0',
              fontSize: '19px',
              fontWeight: 800,
              color: UI.text,
            }}
          >
            Sales reports
          </h2>
        </div>

        <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
          {(['Today', 'This Week', 'This Month'] as const).map((r) => (
            <button
              key={r}
              type="button"
              onClick={() => setRangeFilter(r)}
              style={{
                padding: '6px 12px',
                borderRadius: '9px',
                border: '1px solid',
                borderColor: rangeFilter === r ? UI.accent : UI.borderStrong,
                backgroundColor: rangeFilter === r ? UI.accent : UI.surface,
                color: rangeFilter === r ? '#ffffff' : '#334155',
                fontSize: '11.5px',
                fontWeight: 600,
                cursor: 'pointer',
              }}
            >
              {r}
            </button>
          ))}
          <button
            type="button"
            onClick={exportSalesReportCsv}
            style={{
              backgroundColor: UI.surface,
              color: UI.text,
              border: `1px solid ${UI.borderStrong}`,
              borderRadius: '9px',
              padding: '6px 12px',
              fontSize: '11.5px',
              fontWeight: 600,
              cursor: 'pointer',
            }}
          >
            ↓ Export report
          </button>
        </div>
      </div>

      {syncMessage && (
        <div
          style={{
            backgroundColor: '#ecfdf5',
            border: '1px solid #a7f3d0',
            color: '#047857',
            borderRadius: '12px',
            padding: '9px 14px',
            fontSize: '12px',
            fontWeight: 600,
          }}
        >
          {syncMessage}
        </div>
      )}

      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))',
          gap: '12px',
          minWidth: 0,
        }}
      >
        <div
          style={{
            backgroundColor: UI.surface,
            border: `1px solid ${UI.border}`,
            borderRadius: '14px',
            padding: '15px',
            minWidth: 0,
            boxShadow: UI.shadowCard,
          }}
        >
          <div style={{ fontSize: '11px', color: UI.textMuted }}>
            Net Recorded Sales ({rangeFilter})
          </div>
          <div
            style={{
              fontSize: '19px',
              fontWeight: 800,
              color: UI.text,
              marginTop: '4px',
              whiteSpace: 'nowrap',
            }}
          >
            ₹{grossSales.toFixed(2)}
          </div>
        </div>
        <div
          style={{
            backgroundColor: UI.surface,
            border: `1px solid ${UI.border}`,
            borderRadius: '14px',
            padding: '15px',
            minWidth: 0,
            boxShadow: UI.shadowCard,
          }}
        >
          <div style={{ fontSize: '11px', color: UI.textMuted }}>
            Dine-in Sales
          </div>
          <div
            style={{
              fontSize: '18px',
              fontWeight: 800,
              color: UI.text,
              marginTop: '4px',
              whiteSpace: 'nowrap',
            }}
          >
            ₹{dineInSales.toFixed(2)}
          </div>
        </div>
        <div
          style={{
            backgroundColor: UI.surface,
            border: `1px solid ${UI.border}`,
            borderRadius: '14px',
            padding: '15px',
            minWidth: 0,
            boxShadow: UI.shadowCard,
          }}
        >
          <div style={{ fontSize: '11px', color: UI.textMuted }}>
            Takeaway Sales
          </div>
          <div
            style={{
              fontSize: '18px',
              fontWeight: 800,
              color: UI.text,
              marginTop: '4px',
              whiteSpace: 'nowrap',
            }}
          >
            ₹{takeawaySales.toFixed(2)}
          </div>
        </div>
      </div>
    </div>
  );
}

type SubscriptionAndPricingViewProps = {
  currentPlan: PlanCycle;
  trialDaysLeft: number;
  onSelectPlan: (plan: PlanCycle) => void;
};

function SubscriptionAndPricingView({
  currentPlan,
  trialDaysLeft,
  onSelectPlan,
}: SubscriptionAndPricingViewProps) {
  const plans: {
    id: PlanCycle;
    title: string;
    price: string;
    cadence: string;
    note: string;
    ctaActive: string;
    ctaSelect: string;
    highlight?: boolean;
  }[] = [
    {
      id: 'Free Trial',
      title: '1 Month Free Trial',
      price: '₹0',
      cadence: `30 days free · ${trialDaysLeft} days remaining`,
      note: 'Full POS billing, menu & categories, order history & local backup',
      ctaActive: 'Trial Active',
      ctaSelect: 'Start 1-Month Free Trial',
      highlight: true,
    },
    {
      id: 'Monthly',
      title: 'Monthly',
      price: '₹699',
      cadence: 'Every month after trial',
      note: 'POS billing, menu & categories, local history',
      ctaActive: 'Current Plan',
      ctaSelect: 'Select Monthly',
    },
    {
      id: 'Quarterly',
      title: 'Quarterly',
      price: '₹1,899',
      cadence: 'Every 3 months',
      note: 'Save ₹198 per quarter with priority setup',
      ctaActive: 'Current Plan',
      ctaSelect: 'Select Quarterly',
    },
    {
      id: 'Annual',
      title: 'Annual',
      price: '₹6,999',
      cadence: 'Every year · Best value',
      note: 'Best value for busy kitchens & reports',
      ctaActive: 'Current Plan',
      ctaSelect: 'Select Annual',
    },
  ];

  return (
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        gap: '16px',
        width: '100%',
        minWidth: 0,
      }}
    >
      <div>
        <h2
          style={{
            margin: '2px 0 0',
            fontSize: '19px',
            fontWeight: 800,
            color: UI.text,
          }}
        >
          Subscription &amp; pricing plans
        </h2>
        <p style={{ margin: '2px 0 0', fontSize: '12px', color: UI.textMuted }}>
          Active plan: <strong>{currentPlan}</strong>
          {currentPlan === 'Free Trial'
            ? ` (${trialDaysLeft} of 30 trial days left)`
            : currentPlan === 'Annual'
            ? ' (₹6,999 / year · Active)'
            : ''}{' '}
          • Restaurant transaction data stays in your local workspace
        </p>
      </div>

      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(190px, 1fr))',
          gap: '14px',
          minWidth: 0,
        }}
      >
        {plans.map((p) => {
          const isCurrent = currentPlan === p.id;
          return (
            <div
              key={p.id}
              style={{
                backgroundColor:
                  p.highlight && !isCurrent ? UI.surfaceWarm : UI.surface,
                border: isCurrent
                  ? `2px solid ${UI.accent}`
                  : p.highlight
                  ? `1.5px solid ${UI.accentBorder}`
                  : `1px solid ${UI.border}`,
                borderRadius: '16px',
                padding: '18px',
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'space-between',
                gap: '12px',
                minWidth: 0,
                boxSizing: 'border-box',
                boxShadow: UI.shadowCard,
              }}
            >
              <div>
                <div
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    gap: '8px',
                  }}
                >
                  <span
                    style={{
                      fontSize: '14px',
                      fontWeight: 700,
                      color: UI.text,
                    }}
                  >
                    {p.title}
                  </span>
                  {isCurrent ? (
                    <span
                      style={{
                        backgroundColor: UI.accentSoft,
                        color: UI.accent,
                        border: `1px solid ${UI.accentBorder}`,
                        borderRadius: '999px',
                        padding: '2px 8px',
                        fontSize: '10px',
                        fontWeight: 700,
                        flexShrink: 0,
                      }}
                    >
                      Active
                    </span>
                  ) : p.highlight ? (
                    <span
                      style={{
                        backgroundColor: '#ecfdf5',
                        color: '#047857',
                        border: '1px solid #a7f3d0',
                        borderRadius: '999px',
                        padding: '2px 8px',
                        fontSize: '10px',
                        fontWeight: 700,
                        flexShrink: 0,
                      }}
                    >
                      1 Month Free
                    </span>
                  ) : null}
                </div>
                <div
                  style={{
                    fontSize: '23px',
                    fontWeight: 800,
                    color: UI.text,
                    marginTop: '8px',
                    whiteSpace: 'nowrap',
                  }}
                >
                  {p.price}
                </div>
                <div style={{ fontSize: '11px', color: UI.textMuted }}>
                  {p.cadence}
                </div>
                <p
                  style={{
                    fontSize: '12px',
                    color: '#475569',
                    marginTop: '10px',
                    marginBottom: 0,
                  }}
                >
                  {p.note}
                </p>
              </div>

              <button
                type="button"
                onClick={() => onSelectPlan(p.id)}
                style={{
                  width: '100%',
                  backgroundColor: isCurrent ? '#0f172a' : UI.accent,
                  color: '#ffffff',
                  border: 'none',
                  borderRadius: '10px',
                  padding: '9px 12px',
                  fontSize: '12px',
                  fontWeight: 600,
                  cursor: 'pointer',
                }}
              >
                {isCurrent ? p.ctaActive : p.ctaSelect}
              </button>
            </div>
          );
        })}
      </div>
    </div>
  );
}

type SuperAdminViewProps = {
  restaurants: AdminRestaurantRecord[];
  onUpdateRestaurant: (updated: AdminRestaurantRecord) => void;
  onExitSuperAdmin: () => void;
};

function SuperAdminView({
  restaurants,
  onUpdateRestaurant,
  onExitSuperAdmin,
}: SuperAdminViewProps) {
  const [detailsRecord, setDetailsRecord] =
    useState<AdminRestaurantRecord | null>(null);
  const [editPlanRecord, setEditPlanRecord] =
    useState<AdminRestaurantRecord | null>(null);
  const [editStatus, setEditStatus] = useState<'Active' | 'Trial' | 'Expired'>(
    'Active'
  );
  const [editPlan, setEditPlan] = useState<PlanCycle | 'Free trial'>('Monthly');

  const openEditPlanModal = (rec: AdminRestaurantRecord) => {
    setEditPlanRecord(rec);
    setEditStatus(rec.status);
    setEditPlan(rec.plan);
  };

  const handleSavePlanModal = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!editPlanRecord) return;
    onUpdateRestaurant({
      ...editPlanRecord,
      status: editStatus,
      plan: editPlan,
    });
    setEditPlanRecord(null);
  };

  return (
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        gap: '16px',
        width: '100%',
        minWidth: 0,
      }}
    >
      <div
        style={{
          display: 'flex',
          flexWrap: 'wrap',
          justifyContent: 'space-between',
          alignItems: 'center',
          gap: '10px',
        }}
      >
        <div style={{ minWidth: 0 }}>
          <h2
            style={{
              margin: '2px 0 0',
              fontSize: '19px',
              fontWeight: 800,
              color: UI.text,
            }}
          >
            PRCBO Tech · Super Admin
          </h2>
          <p
            style={{ margin: '2px 0 0', fontSize: '12px', color: UI.textMuted }}
          >
            Subscription &amp; onboarding management only — restaurant
            transaction records remain private in local workspaces
          </p>
        </div>

        <button
          type="button"
          onClick={onExitSuperAdmin}
          style={{
            backgroundColor: UI.accent,
            color: '#ffffff',
            border: 'none',
            borderRadius: '10px',
            padding: '8px 14px',
            fontSize: '12px',
            fontWeight: 600,
            cursor: 'pointer',
            flexShrink: 0,
          }}
        >
          ← Back to Restaurant View
        </button>
      </div>

      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(130px, 1fr))',
          gap: '12px',
          minWidth: 0,
        }}
      >
        {[
          ['Paid subscriptions', '743'],
          ['Trialing', '402'],
          ['Expiring in 7 days', '48'],
          ['Expired', '139'],
        ].map(([label, val]) => (
          <div
            key={label}
            style={{
              backgroundColor: UI.surface,
              border: `1px solid ${UI.border}`,
              borderRadius: '14px',
              padding: '15px',
              minWidth: 0,
              boxShadow: UI.shadowCard,
            }}
          >
            <div style={{ fontSize: '11px', color: UI.textMuted }}>{label}</div>
            <div
              style={{
                fontSize: '19px',
                fontWeight: 800,
                color: UI.text,
                marginTop: '4px',
              }}
            >
              {val}
            </div>
          </div>
        ))}
      </div>

      <div
        style={{
          backgroundColor: UI.surface,
          border: `1px solid ${UI.border}`,
          borderRadius: '16px',
          padding: '16px',
          overflowX: 'auto',
          boxSizing: 'border-box',
          boxShadow: UI.shadowCard,
        }}
      >
        <div
          style={{
            fontSize: '14px',
            fontWeight: 700,
            color: UI.text,
            marginBottom: '12px',
          }}
        >
          Subscription lifecycle &amp; registrations
        </div>

        <table
          style={{
            width: '100%',
            borderCollapse: 'collapse',
            fontSize: '12px',
            textAlign: 'left',
            minWidth: '520px',
          }}
        >
          <thead>
            <tr
              style={{
                borderBottom: `1px solid ${UI.border}`,
                color: UI.textMuted,
              }}
            >
              <th style={{ padding: '8px 6px', fontWeight: 600 }}>
                Restaurant
              </th>
              <th style={{ padding: '8px 6px', fontWeight: 600 }}>Plan</th>
              <th style={{ padding: '8px 6px', fontWeight: 600 }}>
                Renews / Expires
              </th>
              <th style={{ padding: '8px 6px', fontWeight: 600 }}>Status</th>
              <th style={{ padding: '8px 6px', fontWeight: 600 }}>Payment</th>
              <th
                style={{
                  padding: '8px 6px',
                  fontWeight: 600,
                  textAlign: 'right',
                }}
              >
                Actions
              </th>
            </tr>
          </thead>
          <tbody>
            {restaurants.map((r) => (
              <tr
                key={r.id}
                style={{ borderBottom: `1px solid ${UI.surfaceMuted}` }}
              >
                <td
                  style={{
                    padding: '10px 6px',
                    fontWeight: 700,
                    color: UI.text,
                  }}
                >
                  {r.name}{' '}
                  <span style={{ fontWeight: 400, color: UI.textMuted }}>
                    · {r.city}
                  </span>
                </td>
                <td style={{ padding: '10px 6px', color: '#475569' }}>
                  {r.plan}
                </td>
                <td
                  style={{
                    padding: '10px 6px',
                    color: '#475569',
                    whiteSpace: 'nowrap',
                  }}
                >
                  {r.renewsOrExpires}
                </td>
                <td style={{ padding: '10px 6px', whiteSpace: 'nowrap' }}>
                  <span
                    style={{
                      backgroundColor:
                        r.status === 'Active'
                          ? '#ecfdf5'
                          : r.status === 'Trial'
                          ? '#fffbeb'
                          : '#fef2f2',
                      color:
                        r.status === 'Active'
                          ? '#047857'
                          : r.status === 'Trial'
                          ? '#b45309'
                          : '#b91c1c',
                      borderRadius: '8px',
                      padding: '3px 8px',
                      fontSize: '11px',
                      fontWeight: 700,
                    }}
                  >
                    {r.status}
                  </span>
                </td>
                <td style={{ padding: '10px 6px', color: '#475569' }}>
                  {r.paymentState}
                </td>
                <td
                  style={{
                    padding: '10px 6px',
                    textAlign: 'right',
                    whiteSpace: 'nowrap',
                  }}
                >
                  <div style={{ display: 'inline-flex', gap: '10px' }}>
                    <button
                      type="button"
                      onClick={() => setDetailsRecord(r)}
                      style={{
                        background: 'transparent',
                        border: 'none',
                        color: '#2563eb',
                        fontSize: '12px',
                        fontWeight: 600,
                        cursor: 'pointer',
                        padding: 0,
                      }}
                    >
                      Details
                    </button>
                    <button
                      type="button"
                      onClick={() => openEditPlanModal(r)}
                      style={{
                        background: 'transparent',
                        border: 'none',
                        color: UI.accent,
                        fontSize: '12px',
                        fontWeight: 600,
                        cursor: 'pointer',
                        padding: 0,
                      }}
                    >
                      Edit plan
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {detailsRecord && (
        <div
          role="dialog"
          aria-modal="true"
          style={{
            position: 'fixed',
            inset: 0,
            zIndex: 50,
            backgroundColor: 'rgba(15, 23, 42, 0.55)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '16px',
          }}
        >
          <div
            style={{
              width: '100%',
              maxWidth: '420px',
              boxSizing: 'border-box',
              backgroundColor: UI.surface,
              borderRadius: '16px',
              padding: '20px',
              display: 'flex',
              flexDirection: 'column',
              gap: '10px',
              fontSize: '12px',
              overflowWrap: 'anywhere',
              boxShadow: UI.shadowElevated,
            }}
          >
            <div style={{ fontSize: '16px', fontWeight: 700, color: UI.text }}>
              {detailsRecord.name}
            </div>
            <div>
              <strong>Owner:</strong> {detailsRecord.owner}
            </div>
            <div>
              <strong>City:</strong> {detailsRecord.city}
            </div>
            <div>
              <strong>Cuisine:</strong> {detailsRecord.cuisine}
            </div>
            <div>
              <strong>Phone:</strong> {detailsRecord.phone}
            </div>
            <div>
              <strong>Email:</strong> {detailsRecord.email}
            </div>
            <div>
              <strong>Plan:</strong> {detailsRecord.plan} (
              {detailsRecord.status})
            </div>

            <div
              style={{
                display: 'flex',
                justifyContent: 'flex-end',
                marginTop: '8px',
              }}
            >
              <button
                type="button"
                onClick={() => setDetailsRecord(null)}
                style={{
                  padding: '8px 14px',
                  borderRadius: '10px',
                  border: 'none',
                  backgroundColor: '#0f172a',
                  color: '#ffffff',
                  fontSize: '12px',
                  fontWeight: 600,
                  cursor: 'pointer',
                }}
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {editPlanRecord && (
        <div
          role="dialog"
          aria-modal="true"
          style={{
            position: 'fixed',
            inset: 0,
            zIndex: 50,
            backgroundColor: 'rgba(15, 23, 42, 0.55)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '16px',
          }}
        >
          <form
            onSubmit={handleSavePlanModal}
            style={{
              width: '100%',
              maxWidth: '400px',
              boxSizing: 'border-box',
              backgroundColor: UI.surface,
              borderRadius: '16px',
              padding: '20px',
              display: 'flex',
              flexDirection: 'column',
              gap: '12px',
              boxShadow: UI.shadowElevated,
            }}
          >
            <div style={{ fontSize: '15px', fontWeight: 700, color: UI.text }}>
              Edit plan · {editPlanRecord.name}
            </div>

            <div>
              <label
                style={{
                  display: 'block',
                  fontSize: '12px',
                  fontWeight: 600,
                  color: '#334155',
                  marginBottom: '4px',
                }}
              >
                Plan
              </label>
              <select
                value={editPlan}
                onChange={(e) =>
                  setEditPlan(e.target.value as PlanCycle | 'Free trial')
                }
                style={{
                  width: '100%',
                  boxSizing: 'border-box',
                  padding: '8px 10px',
                  borderRadius: '10px',
                  border: `1px solid ${UI.borderStrong}`,
                  fontSize: '12px',
                }}
              >
                <option value="Free trial">Free trial</option>
                <option value="Monthly">Monthly</option>
                <option value="Quarterly">Quarterly</option>
                <option value="Annual">Annual</option>
              </select>
            </div>

            <div>
              <label
                style={{
                  display: 'block',
                  fontSize: '12px',
                  fontWeight: 600,
                  color: '#334155',
                  marginBottom: '4px',
                }}
              >
                Status
              </label>
              <select
                value={editStatus}
                onChange={(e) =>
                  setEditStatus(
                    e.target.value as 'Active' | 'Trial' | 'Expired'
                  )
                }
                style={{
                  width: '100%',
                  boxSizing: 'border-box',
                  padding: '8px 10px',
                  borderRadius: '10px',
                  border: `1px solid ${UI.borderStrong}`,
                  fontSize: '12px',
                }}
              >
                <option value="Active">Active</option>
                <option value="Trial">Trial</option>
                <option value="Expired">Expired</option>
              </select>
            </div>

            <div
              style={{
                display: 'flex',
                justifyContent: 'flex-end',
                gap: '8px',
                marginTop: '6px',
              }}
            >
              <button
                type="button"
                onClick={() => setEditPlanRecord(null)}
                style={{
                  padding: '8px 14px',
                  borderRadius: '10px',
                  border: `1px solid ${UI.borderStrong}`,
                  backgroundColor: UI.surface,
                  fontSize: '12px',
                  fontWeight: 600,
                  cursor: 'pointer',
                }}
              >
                Cancel
              </button>
              <button
                type="submit"
                style={{
                  padding: '8px 14px',
                  borderRadius: '10px',
                  border: 'none',
                  backgroundColor: UI.accent,
                  color: '#ffffff',
                  fontSize: '12px',
                  fontWeight: 600,
                  cursor: 'pointer',
                }}
              >
                Save plan
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}

const STORAGE_KEY = 'kadaiflow-restaurant';

type SavedRestaurant = {
  name: string;
  owner: string;
  city: string;
  cuisine: string;
  email: string;
};

function loadSavedRestaurant(): SavedRestaurant | null {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY) || 'null');
  } catch {
    return null;
  }
}

export default function App() {
  const savedRestaurant = useMemo(() => loadSavedRestaurant(), []);

  const [screen, setScreen] = useState<AppScreen>('landing');
  const [authSubView, setAuthSubView] = useState<AuthSubView>('login');

  const [windowWidth, setWindowWidth] = useState<number>(() =>
    typeof window !== 'undefined' ? window.innerWidth : 1280
  );

  useEffect(() => {
    const handleResize = () => {
      setWindowWidth(window.innerWidth);
    };
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  const isMobileView = windowWidth <= 640;
  const isTabletView = windowWidth <= 900;

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loginStatus, setLoginStatus] = useState('');

  const [forgotIdentifier, setForgotIdentifier] = useState('');
  const [forgotStatus, setForgotStatus] = useState('');
  const [resetNewPassword, setResetNewPassword] = useState('');
  const [resetConfirmPassword, setResetConfirmPassword] = useState('');
  const [resetStatus, setResetStatus] = useState('');

  const [verificationNotice, setVerificationNotice] = useState('');
  const [localActionDialogMsg, setLocalActionDialogMsg] = useState('');

  const [restaurantName, setRestaurantName] = useState('');
  const [ownerName, setOwnerName] = useState('');
  const [phone, setPhone] = useState('');
  const [city, setCity] = useState('');
  const [regEmail, setRegEmail] = useState('');
  const [cuisine, setCuisine] = useState('South Indian');
  const [regPassword, setRegPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [registerStatus, setRegisterStatus] = useState('');
  const [isRegistered, setIsRegistered] = useState(false);

  const [registeredRestaurantName, setRegisteredRestaurantName] = useState(
    savedRestaurant?.name || ''
  );
  const [registeredOwnerName, setRegisteredOwnerName] = useState(
    savedRestaurant?.owner || ''
  );
  const [registeredCity, setRegisteredCity] = useState(
    savedRestaurant?.city || ''
  );
  const [registeredCuisine, setRegisteredCuisine] = useState(
    savedRestaurant?.cuisine || ''
  );

  const [activeNav, setActiveNav] = useState<NavTab>('POS Billing');
  const [billingSubView, setBillingSubView] = useState<BillingSubView>('pos');
  const [checkoutOrderType, setCheckoutOrderType] =
    useState<OrderTypeOption>('Dine-in');

  const [posSearch, setPosSearch] = useState('');
  const [posCategoryFilter, setPosCategoryFilter] = useState<string>('All');

  const [menuTableMode, setMenuTableMode] = useState(false);

  const [transactions, setTransactions] = useState<TransactionRow[]>([]);
  const [latestCompletedOrder, setLatestCompletedOrder] =
    useState<TransactionRow | null>(null);
  const [activeInvoiceOrder, setActiveInvoiceOrder] =
    useState<TransactionRow | null>(null);

  const [isOpenForService, setIsOpenForService] = useState(true);
  const [currentPlan, setCurrentPlan] = useState<PlanCycle>('Free Trial');
  const [trialDaysLeft, setTrialDaysLeft] = useState<number>(30);
  const [superAdminMode, setSuperAdminMode] = useState(false);
  const [adminRestaurants, setAdminRestaurants] = useState<
    AdminRestaurantRecord[]
  >(INITIAL_ADMIN_RESTAURANTS);

  const [orderTypeDashFilter, setOrderTypeDashFilter] = useState<
    'All' | OrderTypeOption
  >('All');
  const [orderSearch, setOrderSearch] = useState('');
  const [todayRevenue, setTodayRevenue] = useState(0);
  const [todayOrdersCount, setTodayOrdersCount] = useState(0);

  const [categories, setCategories] =
    useState<CategoryItem[]>(INITIAL_CATEGORIES);
  const [products, setProducts] = useState<MenuProduct[]>([]);
  const [productFormMode, setProductFormMode] = useState<'add' | 'edit'>('add');
  const [editingProduct, setEditingProduct] = useState<MenuProduct>({
    id: 'prod-default',
    name: '',
    category: 'Breakfast/Tiffin',
    price: 0,
    description: '',
    availableForBilling: true,
    ordersLabel: '0 orders',
  });
  const [productBanner, setProductBanner] = useState('');
  const [cart, setCart] = useState<CartItem[]>([]);

  const handleSelectPlan = (plan: PlanCycle) => {
    setCurrentPlan(plan);
    if (plan === 'Free Trial') {
      setTrialDaysLeft(30);
      setProductBanner('1 Month Free Trial (30 days) activated!');
    } else {
      setProductBanner(`Switched plan to ${plan}.`);
    }
  };

  const goToLanding = () => {
    setLoginStatus('');
    setRegisterStatus('');
    setScreen('landing');
  };

  const goToLogin = () => {
    setLoginStatus('');
    setRegisterStatus('');
    setForgotStatus('');
    setResetStatus('');
    setVerificationNotice('');
    setSuperAdminMode(false);
    setAuthSubView('login');
    setScreen('auth');
  };

  const goToRegister = () => {
    setLoginStatus('');
    setRegisterStatus('');
    setIsRegistered(false);
    setScreen('register');
  };

  const goToWelcomeWorkspace = () => {
    setScreen('welcome');
  };

  const goToDashboard = () => {
    setLoginStatus('');
    setRegisterStatus('');
    setSuperAdminMode(false);
    setActiveNav('POS Billing');
    setBillingSubView('pos');
    setScreen('dashboard');
  };

  const handleAddCategory = (name: string) => {
    setCategories((prev) => [
      ...prev,
      { id: `cat-${Date.now()}`, name, productCount: 0 },
    ]);
    setLocalActionDialogMsg(`Category "${name}" saved on this device.`);
  };

  const handleSaveEditedCategory = (id: string, newName: string) => {
    const oldCat = categories.find((c) => c.id === id);
    setCategories((prev) =>
      prev.map((c) => (c.id === id ? { ...c, name: newName } : c))
    );
    if (oldCat) {
      setProducts((prev) =>
        prev.map((p) =>
          p.category === oldCat.name ? { ...p, category: newName } : p
        )
      );
    }
  };

  const handleConfirmMoveAndDeleteCategory = (
    categoryToDelete: CategoryItem,
    targetCategoryName: string
  ) => {
    setProducts((prev) =>
      prev.map((p) =>
        p.category.toLowerCase() === categoryToDelete.name.toLowerCase()
          ? { ...p, category: targetCategoryName }
          : p
      )
    );
    setCategories((prev) => prev.filter((c) => c.id !== categoryToDelete.id));
  };

  const handleResetDemoCategories = () => {
    setCategories(INITIAL_CATEGORIES);
  };

  const openAddProduct = () => {
    setSuperAdminMode(false);
    setMenuTableMode(false);
    setProductBanner('');
    setProductFormMode('add');
    setEditingProduct({
      id: `prod-${Date.now()}`,
      name: '',
      category: categories[0]?.name || 'Breakfast/Tiffin',
      price: 0,
      description: '',
      availableForBilling: true,
      ordersLabel: '0 orders',
    });
    setActiveNav('Menu');
  };

  const handleNavSelect = (item: NavTab) => {
    setSuperAdminMode(false);
    setProductBanner('');
    if (item === 'Menu') {
      setMenuTableMode(false);
      setProductFormMode('add');
      setEditingProduct({
        id: `prod-${Date.now()}`,
        name: '',
        category: categories[0]?.name || 'Breakfast/Tiffin',
        price: 0,
        description: '',
        availableForBilling: true,
        ordersLabel: '0 orders',
      });
    }
    if (item === 'POS Billing') {
      setBillingSubView('pos');
    }
    setActiveNav(item);
  };

  const displayRestaurantName =
    registeredRestaurantName || restaurantName.trim();
  const activeRestaurantName =
    displayRestaurantName.trim() || 'Your Restaurant';
  const displayOwnerName = registeredOwnerName || ownerName.trim();
  const displayCity = registeredCity || city.trim();
  const displayCuisine = registeredCuisine || cuisine;
  const displayVerificationEmail =
    regEmail.trim() || email.trim() || 'you@example.com';
  const kadaiPrefix = getKadaiPrefix(activeRestaurantName);

  const handleSaveProduct = (saved: MenuProduct, mode: 'add' | 'edit') => {
    setProducts((prev) => {
      if (mode === 'add') return [saved, ...prev];
      return prev.map((p) => (p.id === saved.id ? saved : p));
    });
    setEditingProduct(saved);
    setLocalActionDialogMsg(`Product "${saved.name}" saved on this device.`);
    setProductBanner(
      mode === 'add'
        ? `Added "${saved.name}" (₹${saved.price.toFixed(
            2
          )}) — ready in POS Billing.`
        : `Updated "${saved.name}" (₹${saved.price.toFixed(2)}) in local data.`
    );
    setBillingSubView('pos');
    setActiveNav('POS Billing');
  };

  const handleDeleteProduct = (id: string) => {
    const remaining = products.filter((p) => p.id !== id);
    setProducts(remaining);
    setCart((prev) => prev.filter((c) => c.product.id !== id));
    if (remaining[0]) {
      setEditingProduct(remaining[0]);
    }
    setProductBanner('Product removed from local menu list.');
    setBillingSubView('pos');
    setActiveNav('POS Billing');
  };

  const addToCart = (prod: MenuProduct) => {
    setCart((prev) => {
      const existing = prev.find((c) => c.product.id === prod.id);
      if (existing) {
        return prev.map((c) =>
          c.product.id === prod.id ? { ...c, qty: c.qty + 1 } : c
        );
      }
      return [...prev, { product: prod, qty: 1 }];
    });
  };

  const posCategories = useMemo(() => {
    const fromProducts = Array.from(new Set(products.map((p) => p.category)));
    return ['All', ...fromProducts];
  }, [products]);

  const filteredPosProducts = useMemo(() => {
    const q = posSearch.trim().toLowerCase();
    return products.filter((p) => {
      const matchesCat =
        posCategoryFilter === 'All' || p.category === posCategoryFilter;
      const matchesQuery =
        !q ||
        p.name.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q) ||
        p.description.toLowerCase().includes(q);
      return matchesCat && matchesQuery;
    });
  }, [products, posSearch, posCategoryFilter]);

  const cartSubtotal = cart.reduce(
    (sum, item) => sum + item.product.price * item.qty,
    0
  );
  const cartTotal = Number(cartSubtotal.toFixed(2));

  const buildOrderFromCart = (): TransactionRow => {
    const nextOrderNum =
      transactions.reduce((max, t) => Math.max(max, t.orderNum), 1000) + 1;
    const lineItems: InvoiceLineItem[] = cart.map((c) => ({
      name: c.product.name,
      qty: c.qty,
      rate: c.product.price,
      amount: Number((c.qty * c.product.price).toFixed(2)),
    }));
    const itemsSummary = cart
      .map((c) => `${c.qty}x ${c.product.name}`)
      .join(', ');
    const subtotalVal = Number(cartSubtotal.toFixed(2));
    const totalVal = Number(cartTotal.toFixed(2));

    return {
      orderNum: nextOrderNum,
      orderType: checkoutOrderType,
      items: itemsSummary,
      lineItems,
      subtotal: subtotalVal,
      discount: 0,
      taxableAmount: totalVal,
      amount: totalVal,
      dateTimeLabel: new Date().toLocaleString('en-IN', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
      }),
      customer: 'Walk-in guest',
    };
  };

  const handleSaveBillFromCart = () => {
    if (cart.length === 0) return;
    const savedOrder = buildOrderFromCart();
    setTransactions((prev) => [savedOrder, ...prev]);
    setTodayRevenue((prev) => prev + Math.round(savedOrder.amount));
    setTodayOrdersCount((prev) => prev + 1);
    setLatestCompletedOrder(savedOrder);
    setActiveInvoiceOrder(savedOrder);
    setCart([]);
    setProductBanner(
      `Bill #${getKadaiPrefix(activeRestaurantName)}-${
        savedOrder.orderNum
      } saved in Order History.`
    );
  };

  const handlePreviewInvoiceFromCart = () => {
    if (cart.length === 0) return;
    const draftOrder = buildOrderFromCart();
    setActiveInvoiceOrder(draftOrder);
    setBillingSubView('invoice-detail');
  };

  const handleDirectGenerateBill = () => {
    if (cart.length === 0) return;
    const newTxn = buildOrderFromCart();

    setTransactions((prev) => [newTxn, ...prev]);
    setTodayRevenue((prev) => prev + Math.round(newTxn.amount));
    setTodayOrdersCount((prev) => prev + 1);
    setLatestCompletedOrder(newTxn);
    setActiveInvoiceOrder(newTxn);
    setCart([]);
    setBillingSubView('bill-success');
  };

  const handleOpenInvoice = (txn: TransactionRow) => {
    setSuperAdminMode(false);
    setActiveInvoiceOrder(txn);
    setBillingSubView('invoice-detail');
    setActiveNav('POS Billing');
  };

  const handleLoginSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!email.trim() || !password.trim()) {
      setLoginStatus('Please enter both Email/Phone and Password.');
      return;
    }
    goToWelcomeWorkspace();
  };

  const handleForgotSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!forgotIdentifier.trim()) {
      setForgotStatus('Please enter your registered email or phone number.');
      return;
    }
    setForgotStatus('');
    setResetStatus('');
    setAuthSubView('password-reset');
  };

  const handlePasswordResetSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!resetNewPassword.trim() || !resetConfirmPassword.trim()) {
      setResetStatus('Please enter and confirm your new password.');
      return;
    }
    if (resetNewPassword !== resetConfirmPassword) {
      setResetStatus('Passwords do not match.');
      return;
    }
    setPassword(resetNewPassword);
    setResetStatus('');
    setLoginStatus('Password updated. Sign in with your new password.');
    setAuthSubView('login');
  };

  const handleRegisterSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (
      !restaurantName.trim() ||
      !ownerName.trim() ||
      !phone.trim() ||
      !city.trim() ||
      !regEmail.trim() ||
      !regPassword.trim() ||
      !confirmPassword.trim()
    ) {
      setRegisterStatus('Please fill out all required fields.');
      setIsRegistered(false);
      return;
    }
    if (regPassword !== confirmPassword) {
      setRegisterStatus('Password and Confirm Password do not match.');
      setIsRegistered(false);
      return;
    }

    setRegisteredRestaurantName(restaurantName.trim());
    setRegisteredOwnerName(ownerName.trim());
    setRegisteredCity(city.trim());
    setRegisteredCuisine(cuisine);
    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({
        name: restaurantName.trim(),
        owner: ownerName.trim(),
        city: city.trim(),
        cuisine,
        email: regEmail.trim(),
      })
    );
    setIsRegistered(true);
    setRegisterStatus('Your Kadai or Restaurant is Registered !');
  };

  const handleNewBill = () => {
    setSuperAdminMode(false);
    setBillingSubView('pos');
    setActiveNav('POS Billing');
  };

  const filteredTransactions = transactions.filter((row) => {
    const code = `${kadaiPrefix}-${row.orderNum}`.toLowerCase();
    const matchesSearch =
      !orderSearch.trim() ||
      code.includes(orderSearch.trim().toLowerCase()) ||
      String(row.orderNum).includes(orderSearch.trim());
    const matchesOrderType =
      orderTypeDashFilter === 'All' || row.orderType === orderTypeDashFilter;
    return matchesSearch && matchesOrderType;
  });

  const avgOrderValue = Math.round(
    todayRevenue / Math.max(todayOrdersCount, 1)
  );

  const maxSales = Math.max(...SALES_POINTS.map((p) => p.value));
  const minSales = Math.min(...SALES_POINTS.map((p) => p.value));
  const chartPoints = SALES_POINTS.map((point, idx) => {
    const x = 24 + idx * 54;
    const ratio = (point.value - minSales) / Math.max(maxSales - minSales, 1);
    const y = 92 - ratio * 66;
    return `${x},${Math.round(y)}`;
  }).join(' ');

  const headerSubtitle = useMemo(() => {
    if (superAdminMode) return 'Super Admin & Lifecycle';
    if (activeNav === 'Menu') {
      return menuTableMode
        ? 'Product Management • Table View'
        : 'Add/Edit Product • Menu';
    }
    if (activeNav === 'Categories') {
      return isTabletView
        ? 'Category Management • Tablet'
        : 'Category Management';
    }
    if (activeNav === 'Order History') return 'Order History';
    if (activeNav === 'Sales Reports') return 'Sales Reports';
    if (activeNav === 'Subscription')
      return currentPlan === 'Free Trial'
        ? `1 Month Free Trial · ${trialDaysLeft} days left`
        : `Subscription & ${currentPlan} Plan`;
    if (activeNav === 'POS Billing') {
      if (billingSubView === 'bill-success') return 'Bill Generated';
      if (billingSubView === 'invoice-detail') return 'Invoice & 80mm Receipt';
      if (billingSubView === 'export-local') return 'Export • Local Data';
      return 'POS Billing';
    }
    return isMobileView
      ? 'Dashboard • Mobile'
      : `Restaurant Dashboard • ${activeNav}`;
  }, [
    activeNav,
    billingSubView,
    currentPlan,
    isMobileView,
    isTabletView,
    menuTableMode,
    superAdminMode,
    trialDaysLeft,
  ]);

  const authHeaderLabel = useMemo(() => {
    if (authSubView === 'forgot-password') return 'Forgot Password';
    if (authSubView === 'password-reset') return 'Password Reset';
    if (authSubView === 'email-verification') return 'Email Verification';
    return 'Login';
  }, [authSubView]);

  const sidebarGroups: { label: string; tabs: NavTab[] }[] = [
    {
      label: 'Counter & Menu',
      tabs: ['POS Billing', 'Menu', 'Categories'],
    },
    {
      label: 'Operations & Plan',
      tabs: ['Dashboard', 'Order History', 'Sales Reports', 'Subscription'],
    },
  ];

  const renderSidebarContent = () => (
    <>
      <div>
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '11px',
            padding: '6px 8px 18px',
            borderBottom: '1px solid rgba(148, 163, 184, 0.14)',
          }}
        >
          <KadaiFlowLogo size={36} />
          <div style={{ minWidth: 0 }}>
            <div
              style={{
                fontSize: '13.5px',
                fontWeight: 800,
                letterSpacing: '0.04em',
                whiteSpace: 'nowrap',
              }}
            >
              KADAI FLOW
            </div>
            <div
              style={{
                fontSize: '11px',
                color: '#94a3b8',
                overflow: 'hidden',
                textOverflow: 'ellipsis',
                whiteSpace: 'nowrap',
                marginTop: '2px',
              }}
            >
              {displayRestaurantName || 'Restaurant Workspace'}
            </div>
          </div>
        </div>

        <div
          style={{
            display: 'flex',
            flexDirection: 'column',
            gap: '16px',
            marginTop: '16px',
          }}
        >
          {sidebarGroups.map((group) => (
            <div key={group.label}>
              <div
                style={{
                  fontSize: '10px',
                  fontWeight: 700,
                  color: '#64748b',
                  letterSpacing: '0.08em',
                  textTransform: 'uppercase',
                  padding: '0 10px 6px',
                }}
              >
                {group.label}
              </div>

              <nav
                style={{
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '3px',
                }}
              >
                {group.tabs.map((item) => {
                  const active = !superAdminMode && activeNav === item;
                  return (
                    <button
                      key={item}
                      type="button"
                      onClick={() => handleNavSelect(item)}
                      style={{
                        position: 'relative',
                        width: '100%',
                        display: 'flex',
                        alignItems: 'center',
                        gap: '10px',
                        textAlign: 'left',
                        backgroundColor: active
                          ? 'rgba(234, 88, 12, 0.14)'
                          : 'transparent',
                        color: active ? '#fdba74' : '#cbd5e1',
                        border: 'none',
                        borderRadius: '10px',
                        padding: '9px 12px 9px 14px',
                        fontSize: '12.5px',
                        fontWeight: active ? 700 : 500,
                        cursor: 'pointer',
                        whiteSpace: 'nowrap',
                        overflow: 'hidden',
                        textOverflow: 'ellipsis',
                        boxSizing: 'border-box',
                      }}
                    >
                      {active && (
                        <span
                          aria-hidden="true"
                          style={{
                            position: 'absolute',
                            left: '3px',
                            top: '7px',
                            bottom: '7px',
                            width: '3px',
                            borderRadius: '999px',
                            backgroundColor: '#f97316',
                          }}
                        />
                      )}
                      <NavIcon tab={item} active={active} />
                      <span
                        style={{
                          overflow: 'hidden',
                          textOverflow: 'ellipsis',
                        }}
                      >
                        {item}
                      </span>
                    </button>
                  );
                })}
              </nav>
            </div>
          ))}
        </div>
      </div>

      <button
        type="button"
        onClick={goToLogin}
        style={{
          width: '100%',
          boxSizing: 'border-box',
          backgroundColor: 'rgba(30, 41, 59, 0.85)',
          color: '#e2e8f0',
          border: '1px solid rgba(148, 163, 184, 0.22)',
          borderRadius: '10px',
          padding: '9px 12px',
          fontSize: '12px',
          fontWeight: 600,
          cursor: 'pointer',
          marginTop: '14px',
        }}
      >
        ← Logout
      </button>
    </>
  );

  return (
    <div
      style={{
        minHeight: '100dvh',
        width: '100%',
        maxWidth: '100%',
        overflowX: 'clip',
        boxSizing: 'border-box',
        fontFamily: 'Inter, system-ui, -apple-system, sans-serif',
        backgroundColor: screen === 'dashboard' ? UI.pageBg : '#1e1b18',
        color: screen === 'dashboard' ? UI.text : '#ffffff',
      }}
    >
      {localActionDialogMsg && (
        <div
          role="dialog"
          aria-modal="true"
          style={{
            position: 'fixed',
            inset: 0,
            zIndex: 60,
            backgroundColor: 'rgba(15, 23, 42, 0.45)',
            backdropFilter: 'blur(3px)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '16px',
          }}
        >
          <div
            style={{
              width: '100%',
              maxWidth: '380px',
              boxSizing: 'border-box',
              backgroundColor: UI.surface,
              color: UI.text,
              borderRadius: '16px',
              padding: '22px',
              boxShadow: UI.shadowElevated,
              display: 'flex',
              flexDirection: 'column',
              gap: '10px',
            }}
          >
            <div style={{ fontSize: '16px', fontWeight: 700 }}>
              Saved on this device.
            </div>
            <div style={{ fontSize: '12px', color: '#475569' }}>
              {localActionDialogMsg}
            </div>
            <div
              style={{
                display: 'flex',
                justifyContent: 'flex-end',
                marginTop: '6px',
              }}
            >
              <button
                type="button"
                onClick={() => setLocalActionDialogMsg('')}
                style={{
                  backgroundColor: UI.accent,
                  color: '#ffffff',
                  border: 'none',
                  borderRadius: '10px',
                  padding: '8px 16px',
                  fontSize: '12px',
                  fontWeight: 600,
                  cursor: 'pointer',
                }}
              >
                Continue
              </button>
            </div>
          </div>
        </div>
      )}

      {screen === 'trial-expired' && (
        <div
          style={{
            minHeight: '100dvh',
            width: '100%',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            backgroundColor: UI.pageBg,
            color: UI.text,
            padding: '20px',
            boxSizing: 'border-box',
          }}
        >
          <div
            style={{
              width: '100%',
              maxWidth: '460px',
              boxSizing: 'border-box',
              backgroundColor: UI.surface,
              border: `1px solid ${UI.border}`,
              borderRadius: '18px',
              padding: '28px',
              boxShadow: UI.shadowElevated,
            }}
          >
            <h2
              style={{ margin: '6px 0 6px', fontSize: '20px', fontWeight: 800 }}
            >
              Your free trial period has ended
            </h2>
            <p
              style={{
                margin: '0 0 18px',
                fontSize: '12px',
                color: UI.textMuted,
                lineHeight: 1.55,
              }}
            >
              Your restaurant menu, categories, and recorded bills remain safely
              stored in your local workspace. Choose a plan to renew
              subscription management.
            </p>
            <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
              <button
                type="button"
                onClick={() => {
                  setActiveNav('Subscription');
                  setScreen('dashboard');
                }}
                style={{
                  backgroundColor: UI.accent,
                  color: '#ffffff',
                  border: 'none',
                  borderRadius: '10px',
                  padding: '9px 16px',
                  fontSize: '12px',
                  fontWeight: 600,
                  cursor: 'pointer',
                }}
              >
                View pricing plans →
              </button>
              <button
                type="button"
                onClick={goToDashboard}
                style={{
                  backgroundColor: UI.surface,
                  color: '#334155',
                  border: `1px solid ${UI.borderStrong}`,
                  borderRadius: '10px',
                  padding: '9px 14px',
                  fontSize: '12px',
                  fontWeight: 600,
                  cursor: 'pointer',
                }}
              >
                Open local workspace
              </button>
            </div>
          </div>
        </div>
      )}

      {screen === 'welcome' && (
        <div
          style={{
            minHeight: '100dvh',
            width: '100%',
            backgroundColor: UI.pageBg,
            color: UI.text,
            display: 'grid',
            gridTemplateColumns: isTabletView
              ? 'minmax(0, 1fr)'
              : 'minmax(300px, 400px) minmax(0, 1fr)',
            minWidth: 0,
          }}
        >
          <div
            style={{
              position: 'relative',
              overflow: 'hidden',
              backgroundColor: '#0f172a',
              color: '#ffffff',
              padding: '28px 24px',
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'space-between',
              gap: '20px',
              minWidth: 0,
              boxSizing: 'border-box',
            }}
          >
            <div
              aria-hidden="true"
              style={{
                position: 'absolute',
                inset: 0,
                backgroundImage: `url(${LANDING_BG_IMAGE})`,
                backgroundSize: 'cover',
                backgroundPosition: 'center',
                opacity: 0.26,
                pointerEvents: 'none',
              }}
            />
            <div
              aria-hidden="true"
              style={{
                position: 'absolute',
                inset: 0,
                background:
                  'linear-gradient(180deg, rgba(15, 23, 42, 0.58) 0%, rgba(15, 23, 42, 0.78) 100%)',
                pointerEvents: 'none',
              }}
            />

            <div style={{ position: 'relative', zIndex: 1 }}>
              <div
                style={{ display: 'flex', alignItems: 'center', gap: '10px' }}
              >
                <KadaiFlowLogo size={34} />
                <div>
                  <div
                    style={{
                      fontSize: '14px',
                      fontWeight: 700,
                      letterSpacing: '0.04em',
                    }}
                  >
                    KADAI FLOW
                  </div>
                  <div style={{ fontSize: '11px', color: '#94a3b8' }}>
                    By PRCBO Tech
                  </div>
                </div>
              </div>

              <h1
                style={{
                  fontSize: '24px',
                  fontWeight: 800,
                  lineHeight: 1.25,
                  marginTop: '28px',
                  marginBottom: '10px',
                }}
              >
                Keep the kitchen busy. Not the billing counter.
              </h1>
              <p
                style={{
                  fontSize: '12px',
                  color: '#cbd5e1',
                  lineHeight: 1.6,
                  margin: 0,
                }}
              >
                Reliable restaurant billing that keeps flowing, with or without
                the internet.
              </p>
            </div>

            <div
              style={{
                position: 'relative',
                zIndex: 1,
                fontSize: '11px',
                color: '#94a3b8',
              }}
            >
              Welcome • Your local workspace
            </div>
          </div>

          <div
            style={{
              padding: isTabletView ? '20px' : '36px 40px',
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'center',
              maxWidth: '640px',
              minWidth: 0,
              boxSizing: 'border-box',
            }}
          >
            <div
              style={{
                fontSize: '10.5px',
                fontWeight: 700,
                color: UI.accent,
                textTransform: 'uppercase',
                letterSpacing: '0.04em',
              }}
            >
              Welcome to Kadai Flow
            </div>
            <h2
              style={{
                margin: '4px 0 6px',
                fontSize: '24px',
                fontWeight: 800,
                color: UI.text,
              }}
            >
              Your business stays with you.
            </h2>
            <p
              style={{
                margin: '0 0 20px',
                fontSize: '12px',
                color: UI.textMuted,
              }}
            >
              You&apos;re all set, {activeRestaurantName}
            </p>

            <div
              style={{
                display: 'flex',
                flexDirection: 'column',
                gap: '10px',
                marginBottom: '22px',
              }}
            >
              {[
                [
                  'Stored on this device',
                  'Products, sales and reports are kept local on this device.',
                ],
                [
                  'Open for business. Even offline.',
                  'No internet? No problem! Keep taking orders and generating bills.',
                ],
                [
                  'Backups are your safety net',
                  'Save regular backups to your device so you can restore anytime.',
                ],
              ].map(([title, desc]) => (
                <div
                  key={title}
                  style={{
                    backgroundColor: UI.surface,
                    border: `1px solid ${UI.border}`,
                    borderRadius: '14px',
                    padding: '13px 16px',
                    display: 'flex',
                    alignItems: 'flex-start',
                    gap: '12px',
                    boxSizing: 'border-box',
                    boxShadow: UI.shadowCard,
                  }}
                >
                  <div style={{ minWidth: 0 }}>
                    <div
                      style={{
                        fontSize: '13px',
                        fontWeight: 700,
                        color: UI.text,
                      }}
                    >
                      {title}
                    </div>
                    <div
                      style={{
                        fontSize: '11.5px',
                        color: UI.textMuted,
                        marginTop: '2px',
                      }}
                    >
                      {desc}
                    </div>
                  </div>
                </div>
              ))}
            </div>

            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '10px' }}>
              <button
                type="button"
                onClick={goToDashboard}
                style={{
                  background:
                    'linear-gradient(135deg, #f97316 0%, #ea580c 100%)',
                  color: '#ffffff',
                  border: 'none',
                  borderRadius: '10px',
                  padding: '10px 18px',
                  fontSize: '13px',
                  fontWeight: 600,
                  cursor: 'pointer',
                  boxShadow: '0 6px 16px rgba(234, 88, 12, 0.25)',
                }}
              >
                Open POS Billing →
              </button>

              <button
                type="button"
                onClick={() => setScreen('trial-expired')}
                style={{
                  backgroundColor: UI.surface,
                  color: '#334155',
                  border: `1px solid ${UI.borderStrong}`,
                  borderRadius: '10px',
                  padding: '10px 14px',
                  fontSize: '12px',
                  fontWeight: 600,
                  cursor: 'pointer',
                }}
              >
                Trial status
              </button>
            </div>
          </div>
        </div>
      )}

      {(screen === 'landing' || screen === 'auth' || screen === 'register') && (
        <div
          style={{
            position: 'relative',
            minHeight: '100dvh',
            width: '100%',
            maxWidth: '100%',
            overflowX: 'clip',
            color: '#ffffff',
            backgroundColor: '#1e1b18',
            backgroundImage: `url(${LANDING_BG_IMAGE})`,
            backgroundSize: 'cover',
            backgroundPosition: 'center',
            backgroundRepeat: 'no-repeat',
            boxSizing: 'border-box',
          }}
        >
          <div
            style={{
              position: 'absolute',
              inset: 0,
              backgroundColor: 'rgba(15, 23, 42, 0.56)',
              pointerEvents: 'none',
            }}
          />

          <header
            style={{
              position: 'relative',
              zIndex: 20,
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              padding: '18px 28px',
            }}
          >
            {screen === 'landing' ? (
              <span />
            ) : (
              <button
                type="button"
                onClick={() => {
                  if (screen === 'register') {
                    goToLogin();
                  } else if (authSubView !== 'login') {
                    setAuthSubView('login');
                  } else {
                    goToLanding();
                  }
                }}
                style={{
                  backgroundColor: 'rgba(15, 23, 42, 0.78)',
                  color: '#ffffff',
                  border: '1px solid rgba(255,255,255,0.2)',
                  borderRadius: '8px',
                  padding: '6px 12px',
                  fontSize: '12px',
                  fontWeight: 600,
                  cursor: 'pointer',
                }}
              >
                ← Back
              </button>
            )}

            {screen === 'landing' ? (
              <button
                type="button"
                onClick={goToLogin}
                style={{
                  background: 'transparent',
                  color: '#f8fafc',
                  border: 'none',
                  fontSize: '14px',
                  fontWeight: 500,
                  cursor: 'pointer',
                  padding: '4px 8px',
                }}
              >
                Login
              </button>
            ) : (
              <span style={{ fontSize: '12px', color: '#e2e8f0' }}>
                {screen === 'auth'
                  ? authHeaderLabel
                  : 'Restaurant Registration'}
              </span>
            )}
          </header>

          <main
            style={{
              position: 'relative',
              zIndex: 20,
              minHeight: 'calc(100dvh - 70px)',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              textAlign: 'center',
              padding: '20px 24px',
              boxSizing: 'border-box',
            }}
          >
            {screen === 'landing' && (
              <>
                <div style={{ marginBottom: '16px' }}>
                  <KadaiFlowLogo size={48} />
                </div>

                <h1
                  style={{
                    fontSize: 'clamp(32px, 5vw, 56px)',
                    fontWeight: 800,
                    letterSpacing: '0.06em',
                    lineHeight: 1.1,
                    margin: 0,
                    textTransform: 'uppercase',
                  }}
                >
                  KADAI FLOW
                </h1>

                <p
                  style={{
                    marginTop: '8px',
                    marginBottom: '22px',
                    fontSize: '12px',
                    color: '#e2e8f0',
                    letterSpacing: '0.03em',
                  }}
                >
                  Powered by PRCBO TECH
                </p>

                <button
                  type="button"
                  onClick={goToLogin}
                  style={{
                    background:
                      'linear-gradient(135deg, #f97316 0%, #ea580c 100%)',
                    color: '#ffffff',
                    border: 'none',
                    fontSize: '13px',
                    fontWeight: 600,
                    padding: '10px 22px',
                    borderRadius: '10px',
                    boxShadow: '0 8px 20px rgba(234, 88, 12, 0.38)',
                    cursor: 'pointer',
                  }}
                >
                  Get started
                </button>
              </>
            )}

            {screen === 'auth' && authSubView === 'login' && (
              <form
                onSubmit={handleLoginSubmit}
                style={{
                  width: '100%',
                  maxWidth: '350px',
                  boxSizing: 'border-box',
                  backgroundColor: 'rgba(15, 23, 42, 0.92)',
                  border: '1px solid rgba(255, 255, 255, 0.16)',
                  borderRadius: '16px',
                  padding: '24px',
                  textAlign: 'left',
                  boxShadow: '0 20px 42px rgba(0, 0, 0, 0.48)',
                }}
              >
                <h2
                  style={{
                    margin: '0 0 4px 0',
                    fontSize: '20px',
                    fontWeight: 700,
                  }}
                >
                  Login
                </h2>
                <p
                  style={{
                    margin: '0 0 18px 0',
                    fontSize: '12px',
                    color: '#cbd5e1',
                  }}
                >
                  KADAI FLOW • Powered by PRCBO TECH
                </p>

                <label
                  htmlFor="login-id"
                  style={{
                    display: 'block',
                    fontSize: '12px',
                    color: '#e2e8f0',
                    marginBottom: '6px',
                  }}
                >
                  Email or Phone
                </label>
                <input
                  id="login-id"
                  type="text"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Enter email or phone"
                  style={{
                    width: '100%',
                    boxSizing: 'border-box',
                    padding: '9px 12px',
                    marginBottom: '12px',
                    borderRadius: '8px',
                    border: '1px solid rgba(148, 163, 184, 0.35)',
                    backgroundColor: '#1e293b',
                    color: '#ffffff',
                    fontSize: '13px',
                  }}
                />

                <div
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    marginBottom: '6px',
                  }}
                >
                  <label
                    htmlFor="login-pass"
                    style={{ fontSize: '12px', color: '#e2e8f0' }}
                  >
                    Password
                  </label>
                  <button
                    type="button"
                    onClick={() => {
                      setForgotIdentifier(email);
                      setForgotStatus('');
                      setAuthSubView('forgot-password');
                    }}
                    style={{
                      background: 'transparent',
                      border: 'none',
                      color: '#fb923c',
                      fontSize: '11px',
                      fontWeight: 600,
                      cursor: 'pointer',
                      padding: 0,
                    }}
                  >
                    Forgot password?
                  </button>
                </div>
                <input
                  id="login-pass"
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  style={{
                    width: '100%',
                    boxSizing: 'border-box',
                    padding: '9px 12px',
                    marginBottom: '16px',
                    borderRadius: '8px',
                    border: '1px solid rgba(148, 163, 184, 0.35)',
                    backgroundColor: '#1e293b',
                    color: '#ffffff',
                    fontSize: '13px',
                  }}
                />

                <button
                  type="submit"
                  style={{
                    width: '100%',
                    background:
                      'linear-gradient(135deg, #f97316 0%, #ea580c 100%)',
                    color: '#ffffff',
                    border: 'none',
                    fontSize: '13px',
                    fontWeight: 600,
                    padding: '10px 14px',
                    borderRadius: '8px',
                    cursor: 'pointer',
                  }}
                >
                  Sign in
                </button>

                <div
                  style={{
                    marginTop: '14px',
                    paddingTop: '12px',
                    borderTop: '1px solid rgba(148, 163, 184, 0.2)',
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    fontSize: '12px',
                    color: '#cbd5e1',
                  }}
                >
                  <span>New user?</span>
                  <button
                    type="button"
                    onClick={goToRegister}
                    style={{
                      background: 'transparent',
                      border: 'none',
                      color: '#fb923c',
                      fontWeight: 600,
                      fontSize: '12px',
                      cursor: 'pointer',
                      padding: 0,
                    }}
                  >
                    Register Restaurant →
                  </button>
                </div>

                {loginStatus && (
                  <p
                    style={{
                      marginTop: '12px',
                      marginBottom: 0,
                      fontSize: '12px',
                      color: '#fdba74',
                    }}
                  >
                    {loginStatus}
                  </p>
                )}
              </form>
            )}

            {screen === 'auth' && authSubView === 'forgot-password' && (
              <form
                onSubmit={handleForgotSubmit}
                style={{
                  width: '100%',
                  maxWidth: '360px',
                  boxSizing: 'border-box',
                  backgroundColor: 'rgba(15, 23, 42, 0.92)',
                  border: '1px solid rgba(255, 255, 255, 0.16)',
                  borderRadius: '16px',
                  padding: '24px',
                  textAlign: 'left',
                  boxShadow: '0 20px 42px rgba(0, 0, 0, 0.48)',
                }}
              >
                <h2
                  style={{
                    margin: '4px 0 4px 0',
                    fontSize: '20px',
                    fontWeight: 700,
                  }}
                >
                  Forgot password?
                </h2>
                <p
                  style={{
                    margin: '0 0 16px 0',
                    fontSize: '12px',
                    color: '#cbd5e1',
                  }}
                >
                  Enter your registered email or phone number to reset your
                  password.
                </p>

                <label
                  htmlFor="forgot-id"
                  style={{
                    display: 'block',
                    fontSize: '12px',
                    color: '#e2e8f0',
                    marginBottom: '6px',
                  }}
                >
                  Email or Phone
                </label>
                <input
                  id="forgot-id"
                  type="text"
                  value={forgotIdentifier}
                  onChange={(e) => setForgotIdentifier(e.target.value)}
                  placeholder="you@example.com"
                  style={{
                    width: '100%',
                    boxSizing: 'border-box',
                    padding: '9px 12px',
                    marginBottom: '14px',
                    borderRadius: '8px',
                    border: '1px solid rgba(148, 163, 184, 0.35)',
                    backgroundColor: '#1e293b',
                    color: '#ffffff',
                    fontSize: '13px',
                  }}
                />

                <button
                  type="submit"
                  style={{
                    width: '100%',
                    backgroundColor: UI.accent,
                    color: '#ffffff',
                    border: 'none',
                    fontSize: '13px',
                    fontWeight: 600,
                    padding: '10px 14px',
                    borderRadius: '8px',
                    cursor: 'pointer',
                  }}
                >
                  Continue to reset →
                </button>

                {forgotStatus && (
                  <p
                    style={{
                      marginTop: '10px',
                      marginBottom: 0,
                      fontSize: '12px',
                      color: '#fdba74',
                    }}
                  >
                    {forgotStatus}
                  </p>
                )}
              </form>
            )}

            {screen === 'auth' && authSubView === 'password-reset' && (
              <form
                onSubmit={handlePasswordResetSubmit}
                style={{
                  width: '100%',
                  maxWidth: '360px',
                  boxSizing: 'border-box',
                  backgroundColor: 'rgba(15, 23, 42, 0.92)',
                  border: '1px solid rgba(255, 255, 255, 0.16)',
                  borderRadius: '16px',
                  padding: '24px',
                  textAlign: 'left',
                  boxShadow: '0 20px 42px rgba(0, 0, 0, 0.48)',
                }}
              >
                <h2
                  style={{
                    margin: '4px 0 4px 0',
                    fontSize: '20px',
                    fontWeight: 700,
                  }}
                >
                  Set new password
                </h2>
                <p
                  style={{
                    margin: '0 0 16px 0',
                    fontSize: '12px',
                    color: '#cbd5e1',
                    overflowWrap: 'anywhere',
                  }}
                >
                  Resetting for {forgotIdentifier || 'your account'}
                </p>

                <label
                  htmlFor="reset-new-pass"
                  style={{
                    display: 'block',
                    fontSize: '12px',
                    color: '#e2e8f0',
                    marginBottom: '6px',
                  }}
                >
                  New Password
                </label>
                <input
                  id="reset-new-pass"
                  type="password"
                  value={resetNewPassword}
                  onChange={(e) => setResetNewPassword(e.target.value)}
                  placeholder="Enter new password"
                  style={{
                    width: '100%',
                    boxSizing: 'border-box',
                    padding: '9px 12px',
                    marginBottom: '12px',
                    borderRadius: '8px',
                    border: '1px solid rgba(148, 163, 184, 0.35)',
                    backgroundColor: '#1e293b',
                    color: '#ffffff',
                    fontSize: '13px',
                  }}
                />

                <label
                  htmlFor="reset-confirm-pass"
                  style={{
                    display: 'block',
                    fontSize: '12px',
                    color: '#e2e8f0',
                    marginBottom: '6px',
                  }}
                >
                  Confirm New Password
                </label>
                <input
                  id="reset-confirm-pass"
                  type="password"
                  value={resetConfirmPassword}
                  onChange={(e) => setResetConfirmPassword(e.target.value)}
                  placeholder="Re-enter new password"
                  style={{
                    width: '100%',
                    boxSizing: 'border-box',
                    padding: '9px 12px',
                    marginBottom: '14px',
                    borderRadius: '8px',
                    border: '1px solid rgba(148, 163, 184, 0.35)',
                    backgroundColor: '#1e293b',
                    color: '#ffffff',
                    fontSize: '13px',
                  }}
                />

                <button
                  type="submit"
                  style={{
                    width: '100%',
                    backgroundColor: UI.accent,
                    color: '#ffffff',
                    border: 'none',
                    fontSize: '13px',
                    fontWeight: 600,
                    padding: '10px 14px',
                    borderRadius: '8px',
                    cursor: 'pointer',
                  }}
                >
                  Update password
                </button>

                {resetStatus && (
                  <p
                    style={{
                      marginTop: '10px',
                      marginBottom: 0,
                      fontSize: '12px',
                      color: '#fdba74',
                    }}
                  >
                    {resetStatus}
                  </p>
                )}
              </form>
            )}

            {screen === 'auth' && authSubView === 'email-verification' && (
              <div
                style={{
                  width: '100%',
                  maxWidth: '380px',
                  boxSizing: 'border-box',
                  backgroundColor: 'rgba(15, 23, 42, 0.94)',
                  border: '1px solid rgba(255, 255, 255, 0.16)',
                  borderRadius: '16px',
                  padding: '24px',
                  textAlign: 'left',
                  boxShadow: '0 20px 42px rgba(0, 0, 0, 0.48)',
                }}
              >
                <h2
                  style={{
                    margin: '4px 0 6px 0',
                    fontSize: '20px',
                    fontWeight: 700,
                  }}
                >
                  Verify your email address.
                </h2>
                <p
                  style={{
                    margin: '0 0 14px 0',
                    fontSize: '12px',
                    color: '#cbd5e1',
                    lineHeight: 1.5,
                    overflowWrap: 'anywhere',
                  }}
                >
                  A verification link has been sent to{' '}
                  <strong style={{ color: '#ffffff' }}>
                    {displayVerificationEmail}
                  </strong>
                  . Check your inbox to activate your restaurant workspace.
                </p>

                <button
                  type="button"
                  onClick={goToWelcomeWorkspace}
                  style={{
                    width: '100%',
                    backgroundColor: UI.accent,
                    color: '#ffffff',
                    border: 'none',
                    fontSize: '13px',
                    fontWeight: 600,
                    padding: '10px 14px',
                    borderRadius: '8px',
                    cursor: 'pointer',
                  }}
                >
                  I&apos;ve verified my email →
                </button>

                <button
                  type="button"
                  onClick={() =>
                    setVerificationNotice(
                      `Verification email resent to ${displayVerificationEmail}.`
                    )
                  }
                  style={{
                    marginTop: '10px',
                    width: '100%',
                    backgroundColor: 'transparent',
                    color: '#cbd5e1',
                    border: '1px solid rgba(148, 163, 184, 0.35)',
                    fontSize: '12px',
                    fontWeight: 600,
                    padding: '8px 12px',
                    borderRadius: '8px',
                    cursor: 'pointer',
                  }}
                >
                  Resend verification link
                </button>

                {verificationNotice && (
                  <p
                    style={{
                      marginTop: '10px',
                      marginBottom: 0,
                      fontSize: '12px',
                      color: '#86efac',
                    }}
                  >
                    {verificationNotice}
                  </p>
                )}
              </div>
            )}

            {screen === 'register' && (
              <form
                onSubmit={handleRegisterSubmit}
                style={{
                  width: '100%',
                  maxWidth: '400px',
                  boxSizing: 'border-box',
                  backgroundColor: 'rgba(15, 23, 42, 0.92)',
                  border: '1px solid rgba(255, 255, 255, 0.16)',
                  borderRadius: '16px',
                  padding: '22px',
                  textAlign: 'left',
                  boxShadow: '0 20px 42px rgba(0, 0, 0, 0.48)',
                }}
              >
                <h2
                  style={{
                    margin: '0 0 4px 0',
                    fontSize: '20px',
                    fontWeight: 700,
                  }}
                >
                  Restaurant Registration
                </h2>
                <p
                  style={{
                    margin: '0 0 14px 0',
                    fontSize: '12px',
                    color: '#cbd5e1',
                  }}
                >
                  Onboard your kadai on KADAI FLOW
                </p>

                <label
                  htmlFor="reg-name"
                  style={{
                    display: 'block',
                    fontSize: '12px',
                    color: '#e2e8f0',
                    marginBottom: '4px',
                  }}
                >
                  Restaurant / Kadai Name
                </label>
                <input
                  id="reg-name"
                  type="text"
                  value={restaurantName}
                  onChange={(e) => setRestaurantName(e.target.value)}
                  placeholder="Enter restaurant or kadai name"
                  style={{
                    width: '100%',
                    boxSizing: 'border-box',
                    padding: '8px 12px',
                    marginBottom: '10px',
                    borderRadius: '8px',
                    border: '1px solid rgba(148, 163, 184, 0.35)',
                    backgroundColor: '#1e293b',
                    color: '#ffffff',
                    fontSize: '13px',
                  }}
                />

                <label
                  htmlFor="reg-owner"
                  style={{
                    display: 'block',
                    fontSize: '12px',
                    color: '#e2e8f0',
                    marginBottom: '4px',
                  }}
                >
                  Owner Name
                </label>
                <input
                  id="reg-owner"
                  type="text"
                  value={ownerName}
                  onChange={(e) => setOwnerName(e.target.value)}
                  placeholder="Enter owner name"
                  style={{
                    width: '100%',
                    boxSizing: 'border-box',
                    padding: '8px 12px',
                    marginBottom: '10px',
                    borderRadius: '8px',
                    border: '1px solid rgba(148, 163, 184, 0.35)',
                    backgroundColor: '#1e293b',
                    color: '#ffffff',
                    fontSize: '13px',
                  }}
                />

                <div
                  style={{
                    display: 'grid',
                    gridTemplateColumns: 'minmax(0, 1fr) minmax(0, 1fr)',
                    gap: '10px',
                    marginBottom: '10px',
                  }}
                >
                  <div style={{ minWidth: 0 }}>
                    <label
                      htmlFor="reg-phone"
                      style={{
                        display: 'block',
                        fontSize: '12px',
                        color: '#e2e8f0',
                        marginBottom: '4px',
                      }}
                    >
                      Phone Number
                    </label>
                    <input
                      id="reg-phone"
                      type="tel"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="1234567890"
                      style={{
                        width: '100%',
                        boxSizing: 'border-box',
                        padding: '8px 12px',
                        borderRadius: '8px',
                        border: '1px solid rgba(148, 163, 184, 0.35)',
                        backgroundColor: '#1e293b',
                        color: '#ffffff',
                        fontSize: '13px',
                      }}
                    />
                  </div>

                  <div style={{ minWidth: 0 }}>
                    <label
                      htmlFor="reg-city"
                      style={{
                        display: 'block',
                        fontSize: '12px',
                        color: '#e2e8f0',
                        marginBottom: '4px',
                      }}
                    >
                      City
                    </label>
                    <input
                      id="reg-city"
                      type="text"
                      value={city}
                      onChange={(e) => setCity(e.target.value)}
                      placeholder="Enter city"
                      style={{
                        width: '100%',
                        boxSizing: 'border-box',
                        padding: '8px 12px',
                        borderRadius: '8px',
                        border: '1px solid rgba(148, 163, 184, 0.35)',
                        backgroundColor: '#1e293b',
                        color: '#ffffff',
                        fontSize: '13px',
                      }}
                    />
                  </div>
                </div>

                <label
                  htmlFor="reg-email"
                  style={{
                    display: 'block',
                    fontSize: '12px',
                    color: '#e2e8f0',
                    marginBottom: '4px',
                  }}
                >
                  Email
                </label>
                <input
                  id="reg-email"
                  type="email"
                  value={regEmail}
                  onChange={(e) => setRegEmail(e.target.value)}
                  placeholder="Enter email address"
                  style={{
                    width: '100%',
                    boxSizing: 'border-box',
                    padding: '8px 12px',
                    marginBottom: '10px',
                    borderRadius: '8px',
                    border: '1px solid rgba(148, 163, 184, 0.35)',
                    backgroundColor: '#1e293b',
                    color: '#ffffff',
                    fontSize: '13px',
                  }}
                />

                <label
                  htmlFor="reg-cuisine"
                  style={{
                    display: 'block',
                    fontSize: '12px',
                    color: '#e2e8f0',
                    marginBottom: '4px',
                  }}
                >
                  Primary Cuisine
                </label>
                <select
                  id="reg-cuisine"
                  value={cuisine}
                  onChange={(e) => setCuisine(e.target.value)}
                  style={{
                    width: '100%',
                    boxSizing: 'border-box',
                    padding: '8px 12px',
                    marginBottom: '10px',
                    borderRadius: '8px',
                    border: '1px solid rgba(148, 163, 184, 0.35)',
                    backgroundColor: '#1e293b',
                    color: '#ffffff',
                    fontSize: '13px',
                  }}
                >
                  <option value="South Indian">South Indian</option>
                  <option value="Tiffin & Filter Coffee">
                    Tiffin &amp; Filter Coffee
                  </option>
                  <option value="Multi-Cuisine">Multi-Cuisine</option>
                  <option value="Bakery & Sweets">Bakery &amp; Sweets</option>
                </select>

                <label
                  htmlFor="reg-password"
                  style={{
                    display: 'block',
                    fontSize: '12px',
                    color: '#e2e8f0',
                    marginBottom: '4px',
                  }}
                >
                  Password
                </label>
                <input
                  id="reg-password"
                  type="password"
                  value={regPassword}
                  onChange={(e) => setRegPassword(e.target.value)}
                  placeholder="Create a password"
                  style={{
                    width: '100%',
                    boxSizing: 'border-box',
                    padding: '8px 12px',
                    marginBottom: '10px',
                    borderRadius: '8px',
                    border: '1px solid rgba(148, 163, 184, 0.35)',
                    backgroundColor: '#1e293b',
                    color: '#ffffff',
                    fontSize: '13px',
                  }}
                />

                <label
                  htmlFor="reg-confirm-password"
                  style={{
                    display: 'block',
                    fontSize: '12px',
                    color: '#e2e8f0',
                    marginBottom: '4px',
                  }}
                >
                  Confirm Password
                </label>
                <input
                  id="reg-confirm-password"
                  type="password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="Re-enter your password"
                  style={{
                    width: '100%',
                    boxSizing: 'border-box',
                    padding: '8px 12px',
                    marginBottom: '14px',
                    borderRadius: '8px',
                    border: '1px solid rgba(148, 163, 184, 0.35)',
                    backgroundColor: '#1e293b',
                    color: '#ffffff',
                    fontSize: '13px',
                  }}
                />

                <button
                  type="submit"
                  style={{
                    width: '100%',
                    backgroundColor: UI.accent,
                    color: '#ffffff',
                    border: 'none',
                    fontSize: '13px',
                    fontWeight: 600,
                    padding: '10px 14px',
                    borderRadius: '8px',
                    cursor: 'pointer',
                  }}
                >
                  Register Restaurant
                </button>

                {registerStatus && (
                  <div
                    style={{
                      marginTop: '12px',
                      display: 'flex',
                      flexDirection: 'column',
                      gap: '8px',
                    }}
                  >
                    <p
                      style={{ margin: 0, fontSize: '12px', color: '#fdba74' }}
                    >
                      {registerStatus}
                    </p>
                    {isRegistered && (
                      <>
                        <button
                          type="button"
                          onClick={() => {
                            setVerificationNotice('');
                            setAuthSubView('email-verification');
                            setScreen('auth');
                          }}
                          style={{
                            width: '100%',
                            backgroundColor: UI.accent,
                            color: '#ffffff',
                            border: 'none',
                            fontSize: '12px',
                            fontWeight: 600,
                            padding: '8px 12px',
                            borderRadius: '8px',
                            cursor: 'pointer',
                          }}
                        >
                          Verify Email →
                        </button>
                        <button
                          type="button"
                          onClick={goToWelcomeWorkspace}
                          style={{
                            width: '100%',
                            backgroundColor: '#1e293b',
                            color: '#fb923c',
                            border: '1px solid rgba(251, 146, 60, 0.5)',
                            fontSize: '12px',
                            fontWeight: 600,
                            padding: '8px 12px',
                            borderRadius: '8px',
                            cursor: 'pointer',
                          }}
                        >
                          Continue to Welcome Workspace →
                        </button>
                      </>
                    )}
                  </div>
                )}
              </form>
            )}
          </main>
        </div>
      )}

      {screen === 'dashboard' && (
        <div
          style={{
            display: 'flex',
            flexDirection: 'row',
            minHeight: '100dvh',
            width: '100%',
            maxWidth: '100%',
            overflowX: 'clip',
            backgroundColor: UI.pageBg,
            boxSizing: 'border-box',
          }}
        >
          {!isMobileView && (
            <aside
              style={{
                width: isTabletView ? '194px' : '234px',
                flexShrink: 0,
                background: 'linear-gradient(180deg, #121826 0%, #0b0f19 100%)',
                color: '#f8fafc',
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'space-between',
                padding: isTabletView ? '16px 12px' : '20px 14px',
                boxSizing: 'border-box',
              }}
            >
              {renderSidebarContent()}
            </aside>
          )}

          <div
            style={{
              flex: 1,
              minWidth: 0,
              display: 'flex',
              flexDirection: 'column',
              boxSizing: 'border-box',
            }}
          >
            <header
              style={{
                backgroundColor: 'rgba(255, 255, 255, 0.95)',
                backdropFilter: 'blur(10px)',
                borderBottom: `1px solid ${UI.border}`,
                padding: isMobileView
                  ? '12px 14px'
                  : isTabletView
                  ? '12px 18px'
                  : '14px 24px',
                display: 'flex',
                flexWrap: 'wrap',
                justifyContent: 'space-between',
                alignItems: 'center',
                gap: '10px',
                boxSizing: 'border-box',
              }}
            >
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '10px',
                  minWidth: 0,
                }}
              >
                {isMobileView && <KadaiFlowLogo size={32} />}

                <div style={{ minWidth: 0 }}>
                  <div
                    style={{
                      fontSize: '10.5px',
                      fontWeight: 600,
                      color: UI.textMuted,
                      letterSpacing: '0.02em',
                    }}
                  >
                    Workspace / {headerSubtitle}
                  </div>
                  <div
                    style={{
                      fontSize: isMobileView ? '15.5px' : '16px',
                      fontWeight: 800,
                      color: UI.text,
                      letterSpacing: '-0.015em',
                      marginTop: '1px',
                    }}
                  >
                    {superAdminMode
                      ? 'PRCBO Tech · Super Admin'
                      : activeRestaurantName}
                  </div>
                </div>
              </div>

              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '8px',
                  flexWrap: 'wrap',
                  flexShrink: 0,
                }}
              >
                <button
                  type="button"
                  onClick={() => setIsOpenForService((prev) => !prev)}
                  style={{
                    backgroundColor: isOpenForService ? '#ecfdf5' : '#fef2f2',
                    color: isOpenForService ? '#047857' : '#b91c1c',
                    border: `1px solid ${
                      isOpenForService ? '#a7f3d0' : '#fecaca'
                    }`,
                    borderRadius: '999px',
                    padding: '6px 12px',
                    fontSize: '11.5px',
                    fontWeight: 700,
                    cursor: 'pointer',
                  }}
                >
                  {isOpenForService ? '● Online' : '● Offline'}
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setSuperAdminMode(false);
                    setActiveNav('POS Billing');
                    setBillingSubView('export-local');
                  }}
                  style={{
                    backgroundColor: UI.surface,
                    color: '#334155',
                    border: `1px solid ${UI.borderStrong}`,
                    borderRadius: '10px',
                    padding: '7px 12px',
                    fontSize: '12px',
                    fontWeight: 600,
                    cursor: 'pointer',
                  }}
                >
                  Export
                </button>

                <button
                  type="button"
                  onClick={handleNewBill}
                  style={{
                    background:
                      'linear-gradient(135deg, #f97316 0%, #ea580c 100%)',
                    color: '#ffffff',
                    border: 'none',
                    borderRadius: '10px',
                    padding: '7px 14px',
                    fontSize: '12px',
                    fontWeight: 600,
                    cursor: 'pointer',
                    boxShadow: '0 4px 12px rgba(234, 88, 12, 0.25)',
                  }}
                >
                  + New Bill
                </button>
              </div>
            </header>

            <main
              style={{
                padding: isMobileView
                  ? '14px 12px 88px'
                  : isTabletView
                  ? '18px'
                  : '22px 24px',
                display: 'flex',
                flexDirection: 'column',
                gap: '16px',
                minWidth: 0,
                boxSizing: 'border-box',
              }}
            >
              {productBanner && (
                <div
                  style={{
                    backgroundColor: UI.accentSoft,
                    border: `1px solid ${UI.accentBorder}`,
                    color: '#9a3412',
                    borderRadius: '12px',
                    padding: '10px 14px',
                    fontSize: isMobileView ? '13px' : '12px',
                    fontWeight: 600,
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    gap: '10px',
                  }}
                >
                  <span style={{ minWidth: 0, overflowWrap: 'anywhere' }}>
                    {productBanner}
                  </span>
                  <button
                    type="button"
                    onClick={() => setProductBanner('')}
                    style={{
                      background: 'transparent',
                      border: 'none',
                      color: '#9a3412',
                      fontWeight: 700,
                      cursor: 'pointer',
                      flexShrink: 0,
                      fontSize: isMobileView ? '14px' : '12px',
                    }}
                  >
                    ✕
                  </button>
                </div>
              )}

              {superAdminMode ? (
                <SuperAdminView
                  restaurants={adminRestaurants}
                  onUpdateRestaurant={(updated) =>
                    setAdminRestaurants((prev) =>
                      prev.map((r) => (r.id === updated.id ? updated : r))
                    )
                  }
                  onExitSuperAdmin={() => setSuperAdminMode(false)}
                />
              ) : activeNav === 'Categories' ? (
                <CategoryManagementSection
                  categories={categories}
                  products={products}
                  restaurantName={activeRestaurantName}
                  city={displayCity}
                  kadaiPrefix={kadaiPrefix}
                  isTabletView={isTabletView}
                  onAddCategory={handleAddCategory}
                  onSaveEditedCategory={handleSaveEditedCategory}
                  onConfirmMoveAndDeleteCategory={
                    handleConfirmMoveAndDeleteCategory
                  }
                  onResetDemo={handleResetDemoCategories}
                />
              ) : activeNav === 'Order History' ? (
                <OrderHistoryView
                  transactions={transactions}
                  kadaiPrefix={kadaiPrefix}
                  onSelectOrderInvoice={handleOpenInvoice}
                  onGoToPos={() => {
                    setBillingSubView('pos');
                    setActiveNav('POS Billing');
                  }}
                />
              ) : activeNav === 'Sales Reports' ? (
                <SalesReportsView
                  transactions={transactions}
                  kadaiPrefix={kadaiPrefix}
                />
              ) : activeNav === 'Subscription' ? (
                <SubscriptionAndPricingView
                  currentPlan={currentPlan}
                  trialDaysLeft={trialDaysLeft}
                  onSelectPlan={handleSelectPlan}
                />
              ) : activeNav === 'Menu' ? (
                <div
                  style={{
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '14px',
                    width: '100%',
                    minWidth: 0,
                  }}
                >
                  <div
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      flexWrap: 'wrap',
                      gap: '8px',
                    }}
                  >
                    <div
                      style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}
                    >
                      <button
                        type="button"
                        onClick={() => setMenuTableMode(false)}
                        style={{
                          padding: '7px 14px',
                          borderRadius: '10px',
                          border: '1px solid',
                          borderColor: !menuTableMode
                            ? UI.accent
                            : UI.borderStrong,
                          backgroundColor: !menuTableMode
                            ? UI.accent
                            : UI.surface,
                          color: !menuTableMode ? '#ffffff' : '#334155',
                          fontSize: '11.5px',
                          fontWeight: 600,
                          cursor: 'pointer',
                        }}
                      >
                        Form view
                      </button>
                      <button
                        type="button"
                        onClick={() => setMenuTableMode(true)}
                        style={{
                          padding: '7px 14px',
                          borderRadius: '10px',
                          border: '1px solid',
                          borderColor: menuTableMode
                            ? UI.accent
                            : UI.borderStrong,
                          backgroundColor: menuTableMode
                            ? UI.accent
                            : UI.surface,
                          color: menuTableMode ? '#ffffff' : '#334155',
                          fontSize: '11.5px',
                          fontWeight: 600,
                          cursor: 'pointer',
                        }}
                      >
                        Product table view
                      </button>
                    </div>
                  </div>

                  {menuTableMode ? (
                    <div
                      style={{
                        backgroundColor: UI.surface,
                        border: `1px solid ${UI.border}`,
                        borderRadius: '16px',
                        padding: '18px',
                        overflowX: 'auto',
                        boxSizing: 'border-box',
                        boxShadow: UI.shadowCard,
                      }}
                    >
                      <div
                        style={{
                          display: 'flex',
                          justifyContent: 'space-between',
                          alignItems: 'center',
                          gap: '10px',
                          flexWrap: 'wrap',
                          marginBottom: '12px',
                        }}
                      >
                        <div>
                          <div
                            style={{
                              fontSize: '15px',
                              fontWeight: 700,
                              color: UI.text,
                            }}
                          >
                            Products directory
                          </div>
                        </div>
                        <button
                          type="button"
                          onClick={openAddProduct}
                          style={{
                            background:
                              'linear-gradient(135deg, #f97316 0%, #ea580c 100%)',
                            color: '#ffffff',
                            border: 'none',
                            borderRadius: '10px',
                            padding: '8px 14px',
                            fontSize: '11.5px',
                            fontWeight: 600,
                            cursor: 'pointer',
                          }}
                        >
                          {products.length > 0
                            ? '+ Add another product'
                            : '+ Add product'}
                        </button>
                      </div>

                      {products.length === 0 ? (
                        <div
                          style={{
                            fontSize: '12px',
                            color: UI.textMuted,
                            padding: '16px 0',
                          }}
                        >
                          No products added yet. Click &ldquo;+ Add
                          product&rdquo; to create one.
                        </div>
                      ) : (
                        <table
                          style={{
                            width: '100%',
                            borderCollapse: 'collapse',
                            fontSize: '12.5px',
                            textAlign: 'left',
                            minWidth: '460px',
                          }}
                        >
                          <thead>
                            <tr
                              style={{
                                borderBottom: `1px solid ${UI.border}`,
                                color: UI.textMuted,
                              }}
                            >
                              <th
                                style={{ padding: '9px 8px', fontWeight: 600 }}
                              >
                                Product
                              </th>
                              <th
                                style={{ padding: '9px 8px', fontWeight: 600 }}
                              >
                                Category
                              </th>
                              <th
                                style={{ padding: '9px 8px', fontWeight: 600 }}
                              >
                                Price
                              </th>
                              <th
                                style={{ padding: '9px 8px', fontWeight: 600 }}
                              >
                                Billing
                              </th>
                              <th
                                style={{
                                  padding: '9px 8px',
                                  fontWeight: 600,
                                  textAlign: 'right',
                                }}
                              >
                                Actions
                              </th>
                            </tr>
                          </thead>
                          <tbody>
                            {products.map((p) => (
                              <tr
                                key={p.id}
                                style={{
                                  borderBottom: `1px solid ${UI.surfaceMuted}`,
                                }}
                              >
                                <td
                                  style={{
                                    padding: '11px 8px',
                                    fontWeight: 700,
                                    color: UI.text,
                                  }}
                                >
                                  {p.name}
                                </td>
                                <td
                                  style={{
                                    padding: '11px 8px',
                                    color: '#475569',
                                  }}
                                >
                                  {p.category}
                                </td>
                                <td
                                  style={{
                                    padding: '11px 8px',
                                    fontWeight: 700,
                                    color: UI.text,
                                    whiteSpace: 'nowrap',
                                  }}
                                >
                                  ₹{p.price.toFixed(2)}
                                </td>
                                <td
                                  style={{
                                    padding: '11px 8px',
                                    color: p.availableForBilling
                                      ? '#047857'
                                      : UI.textMuted,
                                    fontWeight: 600,
                                    whiteSpace: 'nowrap',
                                  }}
                                >
                                  {p.availableForBilling
                                    ? 'Available'
                                    : 'Hidden'}
                                </td>
                                <td
                                  style={{
                                    padding: '11px 8px',
                                    textAlign: 'right',
                                    whiteSpace: 'nowrap',
                                  }}
                                >
                                  <div
                                    style={{
                                      display: 'inline-flex',
                                      gap: '8px',
                                    }}
                                  >
                                    <button
                                      type="button"
                                      onClick={() => {
                                        setMenuTableMode(false);
                                        setProductFormMode('edit');
                                        setEditingProduct(p);
                                      }}
                                      style={{
                                        backgroundColor: '#eff6ff',
                                        border: '1px solid #bfdbfe',
                                        borderRadius: '8px',
                                        color: '#1d4ed8',
                                        fontSize: '11px',
                                        fontWeight: 600,
                                        cursor: 'pointer',
                                        padding: '4px 9px',
                                      }}
                                    >
                                      Edit
                                    </button>
                                    <button
                                      type="button"
                                      onClick={() => {
                                        addToCart(p);
                                        setBillingSubView('pos');
                                        setActiveNav('POS Billing');
                                      }}
                                      style={{
                                        backgroundColor: UI.accentSoft,
                                        border: `1px solid ${UI.accentBorder}`,
                                        borderRadius: '8px',
                                        color: UI.accent,
                                        fontSize: '11px',
                                        fontWeight: 600,
                                        cursor: 'pointer',
                                        padding: '4px 9px',
                                      }}
                                    >
                                      + Bill
                                    </button>
                                  </div>
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      )}
                    </div>
                  ) : (
                    <AddEditProductSection
                      mode={productFormMode}
                      product={editingProduct}
                      existingProducts={products}
                      categories={categories.map((c) => c.name)}
                      restaurantName={activeRestaurantName}
                      city={displayCity}
                      kadaiPrefix={kadaiPrefix}
                      onSelectExistingProductToEdit={(prod) => {
                        setProductFormMode('edit');
                        setEditingProduct(prod);
                      }}
                      onSaveProduct={handleSaveProduct}
                      onDeleteProduct={handleDeleteProduct}
                      onCancel={() => {
                        setBillingSubView('pos');
                        setActiveNav('POS Billing');
                      }}
                    />
                  )}
                </div>
              ) : activeNav === 'POS Billing' ? (
                billingSubView === 'export-local' ? (
                  <ExportLocalDataView
                    transactions={transactions}
                    products={products}
                    categories={categories}
                    kadaiPrefix={kadaiPrefix}
                    onBackToPos={() => setBillingSubView('pos')}
                    onConfirmLocalAction={(msg) => setLocalActionDialogMsg(msg)}
                  />
                ) : billingSubView === 'bill-success' &&
                  latestCompletedOrder ? (
                  <BillSuccessView
                    transaction={latestCompletedOrder}
                    kadaiPrefix={kadaiPrefix}
                    onViewInvoice={handleOpenInvoice}
                    onStartNewOrder={() => setBillingSubView('pos')}
                  />
                ) : billingSubView === 'invoice-detail' &&
                  activeInvoiceOrder ? (
                  <OrderDetailsInvoiceView
                    transaction={activeInvoiceOrder}
                    kadaiPrefix={kadaiPrefix}
                    restaurantName={activeRestaurantName}
                    city={displayCity}
                    isTabletView={isTabletView}
                    onBackToHistory={() => setActiveNav('Order History')}
                  />
                ) : products.length === 0 ? (
                  <div
                    style={{
                      display: 'grid',
                      gridTemplateColumns: isTabletView
                        ? 'minmax(0, 1fr)'
                        : 'minmax(0, 1.8fr) minmax(270px, 1fr)',
                      gap: '18px',
                      alignItems: 'start',
                      width: '100%',
                      minWidth: 0,
                    }}
                  >
                    <div
                      style={{
                        backgroundColor: UI.surface,
                        border: `1px solid ${UI.border}`,
                        borderRadius: '18px',
                        padding: '22px',
                        boxSizing: 'border-box',
                        boxShadow: UI.shadowCard,
                      }}
                    >
                      <div
                        style={{
                          display: 'flex',
                          justifyContent: 'space-between',
                          alignItems: 'center',
                          gap: '10px',
                          flexWrap: 'wrap',
                          paddingBottom: '14px',
                          borderBottom: `1px solid ${UI.surfaceMuted}`,
                        }}
                      >
                        <div>
                          <h2
                            style={{
                              margin: 0,
                              fontSize: '18px',
                              fontWeight: 800,
                              color: UI.text,
                              letterSpacing: '-0.02em',
                            }}
                          >
                            POS Billing
                          </h2>
                          <p
                            style={{
                              margin: '2px 0 0',
                              fontSize: '12px',
                              color: UI.textMuted,
                            }}
                          >
                            0 menu items available
                          </p>
                        </div>

                        <button
                          type="button"
                          onClick={openAddProduct}
                          style={{
                            background:
                              'linear-gradient(135deg, #f97316 0%, #ea580c 100%)',
                            color: '#ffffff',
                            border: 'none',
                            borderRadius: '10px',
                            padding: '8px 14px',
                            fontSize: '12px',
                            fontWeight: 600,
                            cursor: 'pointer',
                          }}
                        >
                          + Add Menu Item
                        </button>
                      </div>

                      <div
                        style={{
                          marginTop: '18px',
                          padding: '36px 20px',
                          textAlign: 'center',
                          borderRadius: '14px',
                          border: `1px dashed ${UI.borderStrong}`,
                          backgroundColor: UI.surfaceMuted,
                        }}
                      >
                        <div
                          style={{
                            width: '44px',
                            height: '44px',
                            borderRadius: '12px',
                            backgroundColor: UI.accentSoft,
                            border: `1px solid ${UI.accentBorder}`,
                            color: UI.accent,
                            display: 'inline-flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            margin: '0 auto 10px',
                          }}
                        >
                          <svg
                            width="20"
                            height="20"
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="2"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                          >
                            <path d="M3 2v7c0 1.1.9 2 2 2h4a2 2 0 0 0 2-2V2" />
                            <path d="M7 2v20" />
                            <path d="M21 15V2v0a5 5 0 0 0-5 5v6c0 1.1.9 2 2 2h3Zm0 0v7" />
                          </svg>
                        </div>
                        <h3
                          style={{
                            margin: '0 0 6px',
                            fontSize: '16px',
                            fontWeight: 700,
                            color: UI.text,
                          }}
                        >
                          Your menu is empty
                        </h3>
                        <p
                          style={{
                            margin: '0 auto 16px',
                            maxWidth: '340px',
                            fontSize: '12px',
                            color: UI.textMuted,
                            lineHeight: 1.5,
                          }}
                        >
                          Add dishes and prices to start taking dine-in or
                          takeaway bills.
                        </p>
                        <button
                          type="button"
                          onClick={openAddProduct}
                          style={{
                            background:
                              'linear-gradient(135deg, #f97316 0%, #ea580c 100%)',
                            color: '#ffffff',
                            border: 'none',
                            borderRadius: '10px',
                            padding: '10px 18px',
                            fontSize: '12.5px',
                            fontWeight: 600,
                            cursor: 'pointer',
                            boxShadow: '0 6px 16px rgba(234, 88, 12, 0.25)',
                          }}
                        >
                          + Add Menu Item
                        </button>
                      </div>
                    </div>

                    <div
                      style={{
                        backgroundColor: UI.surface,
                        border: `1px solid ${UI.border}`,
                        borderRadius: '18px',
                        padding: '18px',
                        display: 'flex',
                        flexDirection: 'column',
                        gap: '12px',
                        boxSizing: 'border-box',
                        boxShadow: UI.shadowCard,
                      }}
                    >
                      <div
                        style={{
                          fontSize: '15px',
                          fontWeight: 800,
                          color: UI.text,
                        }}
                      >
                        Order summary
                      </div>
                      <div
                        style={{
                          fontSize: '12px',
                          color: UI.textMuted,
                          padding: '20px 12px',
                          textAlign: 'center',
                          backgroundColor: UI.surfaceMuted,
                          borderRadius: '12px',
                          border: `1px dashed ${UI.border}`,
                        }}
                      >
                        No items selected yet.
                      </div>
                    </div>
                  </div>
                ) : (
                  <div
                    style={{
                      display: 'grid',
                      gridTemplateColumns: isTabletView
                        ? 'minmax(0, 1fr)'
                        : 'minmax(0, 1.8fr) minmax(270px, 1fr)',
                      gap: isMobileView ? '14px' : '18px',
                      alignItems: 'start',
                      width: '100%',
                      minWidth: 0,
                    }}
                  >
                    <div
                      style={{
                        backgroundColor: UI.surface,
                        border: `1px solid ${UI.border}`,
                        borderRadius: '18px',
                        padding: isMobileView ? '15px 12px' : '18px',
                        minWidth: 0,
                        boxSizing: 'border-box',
                        boxShadow: UI.shadowCard,
                      }}
                    >
                      <div
                        style={{
                          display: 'flex',
                          justifyContent: 'space-between',
                          alignItems: 'center',
                          gap: '8px',
                          flexWrap: 'wrap',
                          marginBottom: '12px',
                        }}
                      >
                        <div>
                          <div
                            style={{
                              fontSize: isMobileView ? '18px' : '17px',
                              fontWeight: 800,
                              color: UI.text,
                              letterSpacing: '-0.02em',
                            }}
                          >
                            POS Billing
                          </div>
                          <div
                            style={{
                              fontSize: isMobileView ? '12.5px' : '12px',
                              color: UI.textMuted,
                              marginTop: '2px',
                            }}
                          >
                            {products.length} menu item
                            {products.length === 1 ? '' : 's'} · Tap to add
                          </div>
                        </div>
                        <button
                          type="button"
                          onClick={openAddProduct}
                          style={{
                            background:
                              'linear-gradient(135deg, #f97316 0%, #ea580c 100%)',
                            color: '#ffffff',
                            border: 'none',
                            borderRadius: '10px',
                            padding: '8px 14px',
                            fontSize: '12px',
                            fontWeight: 600,
                            cursor: 'pointer',
                            boxShadow: '0 4px 12px rgba(234, 88, 12, 0.24)',
                          }}
                        >
                          + Add Menu Item
                        </button>
                      </div>

                      <div
                        style={{
                          display: 'flex',
                          flexDirection: 'column',
                          gap: '10px',
                          marginBottom: '14px',
                        }}
                      >
                        <input
                          type="text"
                          value={posSearch}
                          onChange={(e) => setPosSearch(e.target.value)}
                          placeholder="Search menu item or category..."
                          style={{
                            width: '100%',
                            boxSizing: 'border-box',
                            padding: '8px 12px',
                            borderRadius: '10px',
                            border: `1px solid ${UI.borderStrong}`,
                            backgroundColor: UI.surfaceMuted,
                            color: UI.text,
                            fontSize: '12.5px',
                          }}
                        />

                        <div
                          style={{
                            display: 'flex',
                            gap: '6px',
                            flexWrap: 'wrap',
                          }}
                        >
                          {posCategories.map((cat) => {
                            const selected = posCategoryFilter === cat;
                            return (
                              <button
                                key={cat}
                                type="button"
                                onClick={() => setPosCategoryFilter(cat)}
                                style={{
                                  padding: '5px 11px',
                                  borderRadius: '999px',
                                  border: '1px solid',
                                  borderColor: selected
                                    ? UI.accent
                                    : UI.borderStrong,
                                  backgroundColor: selected
                                    ? UI.accentSoft
                                    : UI.surface,
                                  color: selected ? UI.accent : '#475569',
                                  fontSize: '11.5px',
                                  fontWeight: selected ? 700 : 600,
                                  cursor: 'pointer',
                                }}
                              >
                                {cat}
                              </button>
                            );
                          })}
                        </div>
                      </div>

                      {filteredPosProducts.length === 0 ? (
                        <div
                          style={{
                            padding: '24px 14px',
                            textAlign: 'center',
                            fontSize: '12px',
                            color: UI.textMuted,
                            backgroundColor: UI.surfaceMuted,
                            borderRadius: '12px',
                            border: `1px dashed ${UI.border}`,
                          }}
                        >
                          No matching menu items for your filter.
                        </div>
                      ) : (
                        <div
                          style={{
                            display: 'grid',
                            gridTemplateColumns: isMobileView
                              ? 'repeat(2, minmax(0, 1fr))'
                              : 'repeat(auto-fill, minmax(168px, 1fr))',
                            gap: isMobileView ? '9px' : '11px',
                            minWidth: 0,
                          }}
                        >
                          {filteredPosProducts.map((prod) => {
                            const cartItem = cart.find(
                              (c) => c.product.id === prod.id
                            );
                            const qtyInCart = cartItem ? cartItem.qty : 0;

                            return (
                              <button
                                key={prod.id}
                                type="button"
                                onClick={() => addToCart(prod)}
                                style={{
                                  textAlign: 'left',
                                  border:
                                    qtyInCart > 0
                                      ? `1.5px solid ${UI.accent}`
                                      : `1px solid ${UI.border}`,
                                  borderRadius: '13px',
                                  padding: '12px',
                                  minHeight: '92px',
                                  backgroundColor:
                                    qtyInCart > 0 ? UI.surfaceWarm : UI.surface,
                                  boxShadow:
                                    qtyInCart > 0
                                      ? '0 8px 20px -6px rgba(234, 88, 12, 0.18)'
                                      : '0 2px 8px rgba(24, 24, 27, 0.03)',
                                  display: 'flex',
                                  flexDirection: 'column',
                                  justifyContent: 'space-between',
                                  gap: '8px',
                                  minWidth: 0,
                                  boxSizing: 'border-box',
                                  cursor: 'pointer',
                                }}
                              >
                                <div style={{ minWidth: 0, width: '100%' }}>
                                  <div
                                    style={{
                                      display: 'flex',
                                      justifyContent: 'space-between',
                                      alignItems: 'center',
                                      gap: '4px',
                                    }}
                                  >
                                    <span
                                      style={{
                                        fontSize: '10px',
                                        fontWeight: 600,
                                        color: UI.textMuted,
                                        backgroundColor: UI.surfaceMuted,
                                        padding: '2px 6px',
                                        borderRadius: '6px',
                                        whiteSpace: 'nowrap',
                                        overflow: 'hidden',
                                        textOverflow: 'ellipsis',
                                      }}
                                    >
                                      {prod.category}
                                    </span>

                                    {qtyInCart > 0 && (
                                      <span
                                        style={{
                                          backgroundColor: UI.accent,
                                          color: '#ffffff',
                                          fontSize: '10px',
                                          fontWeight: 700,
                                          borderRadius: '999px',
                                          padding: '2px 7px',
                                          flexShrink: 0,
                                        }}
                                      >
                                        {qtyInCart}x
                                      </span>
                                    )}
                                  </div>

                                  <div
                                    style={{
                                      fontSize: '13.5px',
                                      fontWeight: 700,
                                      color: UI.text,
                                      marginTop: '6px',
                                      lineHeight: 1.25,
                                      overflowWrap: 'anywhere',
                                    }}
                                  >
                                    {prod.name}
                                  </div>
                                </div>

                                <div
                                  style={{
                                    display: 'flex',
                                    justifyContent: 'space-between',
                                    alignItems: 'center',
                                    width: '100%',
                                  }}
                                >
                                  <span
                                    style={{
                                      fontSize: '13.5px',
                                      fontWeight: 800,
                                      color: UI.accent,
                                      whiteSpace: 'nowrap',
                                    }}
                                  >
                                    ₹{prod.price.toFixed(2)}
                                  </span>
                                </div>
                              </button>
                            );
                          })}
                        </div>
                      )}
                    </div>

                    <div
                      style={{
                        backgroundColor: UI.surface,
                        border: `1px solid ${UI.border}`,
                        borderRadius: '18px',
                        padding: isMobileView ? '16px' : '18px',
                        display: 'flex',
                        flexDirection: 'column',
                        gap: '13px',
                        minWidth: 0,
                        boxSizing: 'border-box',
                        boxShadow: UI.shadowCard,
                      }}
                    >
                      <div
                        style={{
                          display: 'flex',
                          justifyContent: 'space-between',
                          alignItems: 'center',
                          gap: '8px',
                        }}
                      >
                        <div>
                          <div
                            style={{
                              fontSize: isMobileView ? '16px' : '15px',
                              fontWeight: 800,
                              color: UI.text,
                            }}
                          >
                            Order summary
                          </div>
                          <div
                            style={{
                              fontSize: isMobileView ? '12.5px' : '12px',
                              color: UI.textMuted,
                            }}
                          >
                            {cart.reduce((s, c) => s + c.qty, 0)} items
                          </div>
                        </div>

                        <div
                          style={{
                            display: 'inline-flex',
                            backgroundColor: UI.surfaceMuted,
                            border: `1px solid ${UI.border}`,
                            borderRadius: '10px',
                            padding: '2px',
                          }}
                        >
                          {(['Dine-in', 'Takeaway'] as const).map((type) => {
                            const active = checkoutOrderType === type;
                            return (
                              <button
                                key={type}
                                type="button"
                                onClick={() => setCheckoutOrderType(type)}
                                style={{
                                  padding: '6px 11px',
                                  border: 'none',
                                  borderRadius: '8px',
                                  backgroundColor: active
                                    ? UI.accent
                                    : 'transparent',
                                  color: active ? '#ffffff' : '#334155',
                                  fontSize: '12px',
                                  fontWeight: 600,
                                  cursor: 'pointer',
                                }}
                              >
                                {type}
                              </button>
                            );
                          })}
                        </div>
                      </div>

                      {cart.length === 0 ? (
                        <div
                          style={{
                            fontSize: isMobileView ? '13px' : '12px',
                            color: '#94a3b8',
                            padding: '18px 12px',
                            textAlign: 'center',
                            backgroundColor: UI.surfaceMuted,
                            borderRadius: '12px',
                            border: `1px dashed ${UI.border}`,
                          }}
                        >
                          Your order is empty. Select menu items to bill.
                        </div>
                      ) : (
                        <div
                          style={{
                            display: 'flex',
                            flexDirection: 'column',
                            gap: '8px',
                          }}
                        >
                          {cart.map((c) => (
                            <div
                              key={c.product.id}
                              style={{
                                display: 'flex',
                                justifyContent: 'space-between',
                                alignItems: 'flex-start',
                                gap: '10px',
                                fontSize: isMobileView ? '13px' : '12.5px',
                                paddingBottom: '7px',
                                borderBottom: `1px solid ${UI.surfaceMuted}`,
                              }}
                            >
                              <span
                                style={{
                                  minWidth: 0,
                                  overflowWrap: 'anywhere',
                                  fontWeight: 500,
                                }}
                              >
                                {c.qty}x {c.product.name}
                              </span>
                              <strong
                                style={{ whiteSpace: 'nowrap', flexShrink: 0 }}
                              >
                                ₹{(c.qty * c.product.price).toFixed(2)}
                              </strong>
                            </div>
                          ))}
                        </div>
                      )}

                      <div
                        style={{
                          backgroundColor: UI.surfaceWarm,
                          border: `1px solid ${UI.border}`,
                          borderRadius: '12px',
                          padding: '12px 14px',
                          fontSize: isMobileView ? '13px' : '12px',
                        }}
                      >
                        <div
                          style={{
                            display: 'flex',
                            justifyContent: 'space-between',
                            gap: '10px',
                            color: UI.textMuted,
                          }}
                        >
                          <span>Subtotal</span>
                          <span style={{ whiteSpace: 'nowrap' }}>
                            ₹{cartSubtotal.toFixed(2)}
                          </span>
                        </div>
                        <div
                          style={{
                            display: 'flex',
                            justifyContent: 'space-between',
                            gap: '10px',
                            fontWeight: 800,
                            fontSize: isMobileView ? '16.5px' : '15.5px',
                            color: UI.text,
                            marginTop: '6px',
                            paddingTop: '6px',
                            borderTop: `1px solid ${UI.border}`,
                          }}
                        >
                          <span>Grand total</span>
                          <span style={{ whiteSpace: 'nowrap' }}>
                            ₹{cartTotal.toFixed(2)}
                          </span>
                        </div>
                      </div>

                      <div
                        style={{
                          display: 'grid',
                          gridTemplateColumns: 'minmax(0, 1fr) minmax(0, 1fr)',
                          gap: '8px',
                        }}
                      >
                        <button
                          type="button"
                          onClick={handleSaveBillFromCart}
                          disabled={cart.length === 0}
                          style={{
                            backgroundColor: UI.surface,
                            color: cart.length === 0 ? '#94a3b8' : UI.text,
                            border: `1px solid ${UI.borderStrong}`,
                            borderRadius: '10px',
                            padding: '10px',
                            fontSize: '12px',
                            fontWeight: 600,
                            cursor:
                              cart.length === 0 ? 'not-allowed' : 'pointer',
                            whiteSpace: 'nowrap',
                          }}
                        >
                          Save bill
                        </button>

                        <button
                          type="button"
                          onClick={handlePreviewInvoiceFromCart}
                          disabled={cart.length === 0}
                          style={{
                            backgroundColor: UI.surface,
                            color: cart.length === 0 ? '#94a3b8' : UI.text,
                            border: `1px solid ${UI.borderStrong}`,
                            borderRadius: '10px',
                            padding: '10px',
                            fontSize: '12px',
                            fontWeight: 600,
                            cursor:
                              cart.length === 0 ? 'not-allowed' : 'pointer',
                            whiteSpace: 'nowrap',
                          }}
                        >
                          Invoice
                        </button>
                      </div>

                      <button
                        type="button"
                        onClick={handleDirectGenerateBill}
                        disabled={cart.length === 0}
                        style={{
                          background:
                            cart.length === 0
                              ? '#fdba74'
                              : 'linear-gradient(135deg, #f97316 0%, #ea580c 100%)',
                          color: '#ffffff',
                          border: 'none',
                          borderRadius: '11px',
                          padding: '11px 14px',
                          fontSize: '13px',
                          fontWeight: 700,
                          cursor: cart.length === 0 ? 'not-allowed' : 'pointer',
                          boxShadow:
                            cart.length === 0
                              ? 'none'
                              : '0 8px 20px rgba(234, 88, 12, 0.28)',
                        }}
                      >
                        Generate bill →
                      </button>
                    </div>
                  </div>
                )
              ) : (
                <>
                  <div
                    style={{
                      display: 'flex',
                      flexWrap: 'wrap',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      gap: '6px',
                      minWidth: 0,
                    }}
                  >
                    <div style={{ minWidth: 0 }}>
                      <h2
                        style={{
                          margin: 0,
                          fontSize: isMobileView ? '19px' : '21px',
                          fontWeight: 800,
                          color: UI.text,
                          letterSpacing: '-0.02em',
                        }}
                      >
                        {displayOwnerName
                          ? `A good day starts here, ${displayOwnerName}.`
                          : 'Dashboard Overview'}
                      </h2>
                      <p
                        style={{
                          margin: '3px 0 0 0',
                          fontSize: '12px',
                          color: UI.textMuted,
                        }}
                      >
                        {[displayRestaurantName, displayCity, displayCuisine]
                          .filter(Boolean)
                          .join(' • ') || 'Real-time restaurant summary'}
                      </p>
                    </div>
                    <span
                      style={{
                        fontSize: '11px',
                        color: '#475569',
                        fontWeight: 600,
                        backgroundColor: UI.surface,
                        border: `1px solid ${UI.border}`,
                        padding: '4px 10px',
                        borderRadius: '999px',
                        flexShrink: 0,
                      }}
                    >
                      {isMobileView ? 'Mobile • Live' : 'Today • Live View'}
                    </span>
                  </div>

                  <div
                    style={{
                      display: 'grid',
                      gridTemplateColumns: isMobileView
                        ? 'repeat(2, minmax(0, 1fr))'
                        : 'repeat(auto-fit, minmax(150px, 1fr))',
                      gap: '12px',
                      minWidth: 0,
                    }}
                  >
                    <div
                      style={{
                        backgroundColor: UI.surface,
                        border: `1px solid ${UI.border}`,
                        borderRadius: '14px',
                        padding: '15px',
                        minWidth: 0,
                        boxSizing: 'border-box',
                        boxShadow: UI.shadowCard,
                      }}
                    >
                      <div style={{ fontSize: '11px', color: UI.textMuted }}>
                        Today&apos;s Revenue
                      </div>
                      <div
                        style={{
                          fontSize: '20px',
                          fontWeight: 800,
                          color: UI.text,
                          marginTop: '4px',
                          whiteSpace: 'nowrap',
                        }}
                      >
                        ₹{todayRevenue.toLocaleString('en-IN')}
                      </div>
                    </div>

                    <div
                      style={{
                        backgroundColor: UI.surface,
                        border: `1px solid ${UI.border}`,
                        borderRadius: '14px',
                        padding: '15px',
                        minWidth: 0,
                        boxSizing: 'border-box',
                        boxShadow: UI.shadowCard,
                      }}
                    >
                      <div style={{ fontSize: '11px', color: UI.textMuted }}>
                        Total Orders
                      </div>
                      <div
                        style={{
                          fontSize: '20px',
                          fontWeight: 800,
                          color: UI.text,
                          marginTop: '4px',
                        }}
                      >
                        {todayOrdersCount}
                      </div>
                    </div>

                    <div
                      style={{
                        backgroundColor: UI.surface,
                        border: `1px solid ${UI.border}`,
                        borderRadius: '14px',
                        padding: '15px',
                        minWidth: 0,
                        boxSizing: 'border-box',
                        boxShadow: UI.shadowCard,
                      }}
                    >
                      <div style={{ fontSize: '11px', color: UI.textMuted }}>
                        Average Order Value
                      </div>
                      <div
                        style={{
                          fontSize: '20px',
                          fontWeight: 800,
                          color: UI.accent,
                          marginTop: '4px',
                          whiteSpace: 'nowrap',
                        }}
                      >
                        ₹{avgOrderValue}
                      </div>
                    </div>

                    <div
                      style={{
                        backgroundColor: UI.surface,
                        border: `1px solid ${UI.border}`,
                        borderRadius: '14px',
                        padding: '15px',
                        minWidth: 0,
                        boxSizing: 'border-box',
                        boxShadow: UI.shadowCard,
                      }}
                    >
                      <div style={{ fontSize: '11px', color: UI.textMuted }}>
                        Menu Items
                      </div>
                      <div
                        style={{
                          fontSize: '20px',
                          fontWeight: 800,
                          color: UI.text,
                          marginTop: '4px',
                        }}
                      >
                        {products.length}
                      </div>
                    </div>
                  </div>

                  <div
                    style={{
                      backgroundColor: UI.surface,
                      border: `1px solid ${UI.border}`,
                      borderRadius: '16px',
                      padding: '16px',
                      minWidth: 0,
                      boxSizing: 'border-box',
                      overflow: 'hidden',
                      boxShadow: UI.shadowCard,
                    }}
                  >
                    <div style={{ fontSize: '12px', color: UI.textMuted }}>
                      Sales chart
                    </div>
                    <div
                      style={{
                        fontSize: '19px',
                        fontWeight: 800,
                        color: UI.text,
                        marginTop: '2px',
                        whiteSpace: 'nowrap',
                      }}
                    >
                      ₹{todayRevenue.toLocaleString('en-IN')}
                    </div>

                    <svg
                      viewBox="0 0 360 110"
                      style={{
                        width: '100%',
                        height: '100px',
                        marginTop: '8px',
                      }}
                    >
                      <line
                        x1="20"
                        y1="95"
                        x2="350"
                        y2="95"
                        stroke="#e7e2da"
                        strokeWidth="1"
                      />
                      <polyline
                        fill="none"
                        stroke={UI.accent}
                        strokeWidth="2.5"
                        points={chartPoints}
                      />
                      {SALES_POINTS.map((p, idx) => {
                        const x = 24 + idx * 54;
                        const ratio =
                          (p.value - minSales) /
                          Math.max(maxSales - minSales, 1);
                        const y = 92 - ratio * 66;
                        return (
                          <g key={p.label}>
                            <circle
                              cx={x}
                              cy={Math.round(y)}
                              r="3.5"
                              fill={UI.accent}
                            />
                            <text
                              x={x}
                              y="108"
                              textAnchor="middle"
                              fontSize="9"
                              fill="#64748b"
                            >
                              {p.label}
                            </text>
                          </g>
                        );
                      })}
                    </svg>
                  </div>

                  <div
                    style={{
                      backgroundColor: UI.surface,
                      border: `1px solid ${UI.border}`,
                      borderRadius: '16px',
                      padding: '16px',
                      minWidth: 0,
                      boxSizing: 'border-box',
                      boxShadow: UI.shadowCard,
                    }}
                  >
                    <div
                      style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        marginBottom: '10px',
                      }}
                    >
                      <span
                        style={{
                          fontSize: '13.5px',
                          fontWeight: 700,
                          color: UI.text,
                        }}
                      >
                        Best-selling products
                      </span>
                      <button
                        type="button"
                        onClick={openAddProduct}
                        style={{
                          background: 'transparent',
                          border: 'none',
                          color: UI.accent,
                          fontSize: '11.5px',
                          fontWeight: 600,
                          cursor: 'pointer',
                          padding: 0,
                        }}
                      >
                        {products.length > 0
                          ? '+ Add another product'
                          : '+ Add product'}
                      </button>
                    </div>

                    {products.length === 0 ? (
                      <div
                        style={{
                          fontSize: '12px',
                          color: UI.textMuted,
                          padding: '12px 0',
                        }}
                      >
                        No products yet. Click &ldquo;+ Add product&rdquo; to
                        add one.
                      </div>
                    ) : (
                      <div
                        style={{
                          display: 'flex',
                          flexDirection: 'column',
                          gap: '8px',
                        }}
                      >
                        {products.map((prod) => (
                          <button
                            key={prod.id}
                            type="button"
                            onClick={() => {
                              setProductFormMode('edit');
                              setEditingProduct(prod);
                              setActiveNav('Menu');
                            }}
                            style={{
                              width: '100%',
                              boxSizing: 'border-box',
                              textAlign: 'left',
                              display: 'flex',
                              justifyContent: 'space-between',
                              alignItems: 'center',
                              gap: '10px',
                              padding: '10px 12px',
                              borderRadius: '12px',
                              backgroundColor: UI.surfaceMuted,
                              border: `1px solid ${UI.border}`,
                              cursor: 'pointer',
                            }}
                          >
                            <div style={{ minWidth: 0 }}>
                              <div
                                style={{
                                  fontSize: '12.5px',
                                  fontWeight: 600,
                                  color: UI.text,
                                  overflowWrap: 'anywhere',
                                }}
                              >
                                {prod.name}
                              </div>
                              <div
                                style={{
                                  fontSize: '11px',
                                  color: UI.textMuted,
                                }}
                              >
                                {prod.ordersLabel || prod.category}
                              </div>
                            </div>
                            <div
                              style={{
                                fontSize: '12.5px',
                                fontWeight: 700,
                                color: UI.accent,
                                whiteSpace: 'nowrap',
                                flexShrink: 0,
                              }}
                            >
                              ₹{prod.price}
                            </div>
                          </button>
                        ))}
                      </div>
                    )}
                  </div>

                  <div
                    style={{
                      backgroundColor: UI.surface,
                      border: `1px solid ${UI.border}`,
                      borderRadius: '16px',
                      padding: '16px',
                      minWidth: 0,
                      boxSizing: 'border-box',
                      boxShadow: UI.shadowCard,
                    }}
                  >
                    <div
                      style={{
                        display: 'flex',
                        flexWrap: 'wrap',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        gap: '8px',
                        marginBottom: '12px',
                      }}
                    >
                      <span
                        style={{
                          fontSize: '13.5px',
                          fontWeight: 700,
                          color: UI.text,
                        }}
                      >
                        Recent transactions
                      </span>

                      <div
                        style={{
                          display: 'flex',
                          flexWrap: 'wrap',
                          alignItems: 'center',
                          gap: '6px',
                        }}
                      >
                        <input
                          type="text"
                          value={orderSearch}
                          onChange={(e) => setOrderSearch(e.target.value)}
                          placeholder={`Bill # (${kadaiPrefix}-1001)`}
                          style={{
                            padding: '6px 10px',
                            borderRadius: '8px',
                            border: `1px solid ${UI.borderStrong}`,
                            fontSize: '11px',
                            color: UI.text,
                            backgroundColor: UI.surfaceMuted,
                            maxWidth: '100%',
                            boxSizing: 'border-box',
                          }}
                        />

                        {(['All', 'Dine-in', 'Takeaway'] as const).map(
                          (tab) => {
                            const isSelected = orderTypeDashFilter === tab;
                            return (
                              <button
                                key={tab}
                                type="button"
                                onClick={() => setOrderTypeDashFilter(tab)}
                                style={{
                                  padding: '6px 10px',
                                  borderRadius: '8px',
                                  border: '1px solid',
                                  borderColor: isSelected
                                    ? UI.accent
                                    : UI.borderStrong,
                                  backgroundColor: isSelected
                                    ? UI.accent
                                    : UI.surface,
                                  color: isSelected ? '#ffffff' : '#334155',
                                  fontSize: '11px',
                                  fontWeight: 600,
                                  cursor: 'pointer',
                                }}
                              >
                                {tab}
                              </button>
                            );
                          }
                        )}
                      </div>
                    </div>

                    <div style={{ overflowX: 'auto', width: '100%' }}>
                      <table
                        style={{
                          width: '100%',
                          borderCollapse: 'collapse',
                          fontSize: '12px',
                          textAlign: 'left',
                          minWidth: '420px',
                        }}
                      >
                        <thead>
                          <tr
                            style={{
                              borderBottom: `1px solid ${UI.border}`,
                              color: UI.textMuted,
                            }}
                          >
                            <th style={{ padding: '8px 6px', fontWeight: 600 }}>
                              Bill #
                            </th>
                            <th style={{ padding: '8px 6px', fontWeight: 600 }}>
                              Type
                            </th>
                            <th style={{ padding: '8px 6px', fontWeight: 600 }}>
                              Items
                            </th>
                            <th style={{ padding: '8px 6px', fontWeight: 600 }}>
                              Amount
                            </th>
                            <th
                              style={{
                                padding: '8px 6px',
                                fontWeight: 600,
                                textAlign: 'right',
                              }}
                            >
                              Invoice
                            </th>
                          </tr>
                        </thead>
                        <tbody>
                          {filteredTransactions.map((row) => {
                            const orderCode = `${kadaiPrefix}-${row.orderNum}`;
                            return (
                              <tr
                                key={row.orderNum}
                                style={{
                                  borderBottom: `1px solid ${UI.surfaceMuted}`,
                                }}
                              >
                                <td
                                  style={{
                                    padding: '10px 6px',
                                    fontWeight: 700,
                                    color: UI.text,
                                    whiteSpace: 'nowrap',
                                  }}
                                >
                                  {orderCode}
                                </td>
                                <td
                                  style={{
                                    padding: '10px 6px',
                                    color: '#475569',
                                    whiteSpace: 'nowrap',
                                  }}
                                >
                                  {row.orderType}
                                </td>
                                <td
                                  style={{
                                    padding: '10px 6px',
                                    color: '#475569',
                                    maxWidth: '220px',
                                    overflow: 'hidden',
                                    textOverflow: 'ellipsis',
                                    whiteSpace: 'nowrap',
                                  }}
                                >
                                  {row.items}
                                </td>
                                <td
                                  style={{
                                    padding: '10px 6px',
                                    fontWeight: 700,
                                    color: UI.text,
                                    whiteSpace: 'nowrap',
                                  }}
                                >
                                  ₹{row.amount.toFixed(2)}
                                </td>
                                <td
                                  style={{
                                    padding: '10px 6px',
                                    textAlign: 'right',
                                    whiteSpace: 'nowrap',
                                  }}
                                >
                                  <button
                                    type="button"
                                    onClick={() => handleOpenInvoice(row)}
                                    style={{
                                      backgroundColor: UI.accentSoft,
                                      color: UI.accent,
                                      border: `1px solid ${UI.accentBorder}`,
                                      borderRadius: '8px',
                                      padding: '4px 10px',
                                      fontSize: '11px',
                                      fontWeight: 600,
                                      cursor: 'pointer',
                                    }}
                                  >
                                    Invoice
                                  </button>
                                </td>
                              </tr>
                            );
                          })}
                        </tbody>
                      </table>

                      {filteredTransactions.length === 0 && (
                        <div
                          style={{
                            fontSize: '12px',
                            color: UI.textMuted,
                            padding: '12px 4px',
                          }}
                        >
                          No recorded transactions yet. Generate a bill in POS
                          Billing to see it here.
                        </div>
                      )}
                    </div>
                  </div>
                </>
              )}
            </main>
          </div>

          {isMobileView && (
            <MobileBottomNav
              activeNav={activeNav}
              superAdminMode={superAdminMode}
              onSelectTab={handleNavSelect}
              onLogout={goToLogin}
            />
          )}
        </div>
      )}
    </div>
  );
}
