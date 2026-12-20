import React, { useState, useEffect } from 'react';
import {
  X, ArrowLeft, ArrowRight,
  Phone, Mail, Building, CheckCircle2, RotateCcw,
  AlertCircle, Package, MapPin, HelpCircle,
  ShoppingCart, CheckSquare, Square, Sparkles, ChevronDown
} from 'lucide-react';
import { BrandLogo } from './BrandLogo';
import { MandtechLogo } from './Logo';
import { submitLubricantRequest, type LubricantRequestItem } from '../services/api';
import { useInquiry } from '../context/InquiryContext';
import './LubricantsQuoteModal.css';

const PACKAGING_OPTIONS: { value: string; label: string }[] = [
  { value: '20L', label: '20L (20 Litre Pail)' },
  { value: '209L', label: '209L (209 Litre Drum)' },
  { value: '1000L', label: '1000L (1,000 Litre IBC Tote)' },
  { value: 'Cartons', label: 'Cartons' },
  { value: 'Kits', label: 'Kits' },
  { value: 'Pieces', label: 'Pieces' },
  { value: 'Custom Bulk Volume', label: 'Custom Bulk Volume' },
];

export type LubricantBrand = 'ATLAS COPCO' | 'SULLAIR' | 'INGERSOLL RAND' | 'DENAIR' | 'OTHERS';

export interface FluidGroup {
  group?: string;
  items: string[];
}

export interface BrandLubricantConfig {
  tagline: string;
  defaultFluid: string;
  groups: FluidGroup[];
}

export const ATLAS_COPCO_FOOD_GRADE_ITEMS = [
  'Food Grade - Roto Synthetic Fluid ULTRA',
  'Food Grade - Roto XTEND Duty Fluid',
  'Food Grade - Roto Z Fluid',
  'Food Grade - Roto Inject Fluid NDURANCE',
];

export const BRAND_LUBRICANTS: Record<LubricantBrand, BrandLubricantConfig> = {
  'ATLAS COPCO': {
    tagline: '12 Factory Engineered Formulations & Food-Grade Fluids',
    defaultFluid: 'Roto Synthetic Fluid ULTRA',
    groups: [
      {
        group: 'Atlas Copco Standard & Severe Duty Fluids',
        items: [
          'Roto Synthetic Fluid ULTRA',
          'Roto XTEND Duty Fluid',
          'Roto Z Fluid',
          'Roto Inject Fluid NDURANCE',
          'ParOil M',
          'ParOil S',
          'ParOil M Xtreme',
          'ParOil S Xtreme',
          'ParOil E',
          'Roto H Plus',
          'Roto Glide Green',
        ],
      },
      {
        group: 'Other',
        items: ['Other Atlas Copco Fluid (Specify)'],
      },
    ],
  },
  'INGERSOLL RAND': {
    tagline: 'OEM Ultra Coolants & Precision Rotary Synthetic Fluids',
    defaultFluid: 'Ultra Coolant Synthetic Rotary Coolant',
    groups: [
      {
        group: 'Ingersoll Rand Factory Coolants',
        items: [
          'Ultra Coolant Synthetic Rotary Coolant',
          'Ultra Food Grade',
          'Ultra 4k',
          'Ultra Plus Coolant',
          'Techtrol Gold CL',
          'Techtrol Gold TL',
        ],
      },
      {
        group: 'Other',
        items: ['Other Ingersoll Rand Fluid (Specify)'],
      },
    ],
  },
  'SULLAIR': {
    tagline: 'Sullube Synthetic Coolants, SRF & 24KT Formulations',
    defaultFluid: 'Sullube 32',
    groups: [
      {
        group: 'Sullair Genuine Synthetic Fluids',
        items: [
          'Sullube 32',
          'Sullube 60',
          'SRF I/4000',
          'SRF II/8000',
          '24KT',
          'AWF',
          'Pristine FG',
          'CCL',
        ],
      },
      {
        group: 'Other',
        items: ['Other Sullair Fluid (Specify)'],
      },
    ],
  },
  'DENAIR': {
    tagline: 'High-Performance Rotary Screw Lubricants',
    defaultFluid: 'Denair Screw Compressor Fluid',
    groups: [
      {
        group: 'Denair Specialized Fluids',
        items: [
          'Denair Screw Compressor Fluid',
        ],
      },
      {
        group: 'Other',
        items: ['Other Denair Fluid (Specify)'],
      },
    ],
  },
  'OTHERS': {
    tagline: 'Universal Synthetic, Mineral & High-Temperature Compressor Oils',
    defaultFluid: 'Synthetic Rotary Screw Fluid (8,000h Rating)',
    groups: [
      {
        group: 'Universal Synthetic & Mineral Formulations',
        items: [
          'Synthetic Rotary Screw Fluid (8,000h Rating)',
          'OEM Genuine Factory Fluid',
          'High-Temperature Synthetic Polyolester (POE)',
          'Food-Grade H1 Certified Compressor Oil',
          'Mineral-Based Compressor Break-In Oil',
          'Heavy-Duty Hydraulic & Turbine Oil (ISO VG 32/46/68)',
          'Flushing & Chemical Cleaning Fluid',
        ],
      },
      {
        group: 'Other',
        items: ['Other / Custom Specification (Specify)'],
      },
    ],
  },
};

export function getAllBrandFluids(brand: LubricantBrand): string[] {
  const brandData = BRAND_LUBRICANTS[brand];
  if (!brandData) return [];
  const baseItems = brandData.groups.flatMap((g) => g.items.filter((item) => !item.includes('Other')));
  if (brand === 'ATLAS COPCO') {
    return [...baseItems, ...ATLAS_COPCO_FOOD_GRADE_ITEMS];
  }
  return baseItems;
}

export interface LubricantsQuoteModalProps {
  isOpen: boolean;
  onClose: () => void;
  initialBrand?: LubricantBrand | null;
  initialFluid?: string | null;
  initialFluids?: string[] | null;
}

export const LUBRICANT_BRANDS: {
  id: LubricantBrand;
  name: string;
}[] = [
  { id: 'ATLAS COPCO', name: 'ATLAS COPCO' },
  { id: 'SULLAIR', name: 'SULLAIR' },
  { id: 'INGERSOLL RAND', name: 'INGERSOLL RAND' },
  { id: 'DENAIR', name: 'DENAIR' },
  { id: 'OTHERS', name: 'OTHERS' },
];

// Steps: 1=Brand Selection, 2=Fluid Selection, 3=Quotation Form, 4=Success
type Step = 1 | 2 | 3 | 4;

export default function LubricantsQuoteModal({
  isOpen,
  onClose,
  initialBrand,
  initialFluid,
  initialFluids,
}: LubricantsQuoteModalProps) {
  const [step, setStep] = useState<Step>(1);
  const [selectedBrand, setSelectedBrand] = useState<LubricantBrand | null>(initialBrand || null);
  const [selectedFluids, setSelectedFluids] = useState<string[]>([]);
  const [isFoodGradeExpanded, setIsFoodGradeExpanded] = useState(false);
  const [isFoodGradeHovered, setIsFoodGradeHovered] = useState(false);
  const [customBrand, setCustomBrand] = useState('');
  const [customFluid, setCustomFluid] = useState('');

  // Per-fluid Packaging & Quantity
  const [fluidSpecs, setFluidSpecs] = useState<Record<string, { volume: string; quantity: number }>>({});
  const [companyName, setCompanyName] = useState('');
  const [address, setAddress] = useState('');
  const [contactName, setContactName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [hub, setHub] = useState('Port Harcourt HQ (Elelenwo Ops Yard)');
  const [notes, setNotes] = useState('');

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [cartFeedback, setCartFeedback] = useState<string | null>(null);
  const [successTicket, setSuccessTicket] = useState<{
    id: string;
    brand: string;
    fluidType: string;
    volume: string;
    totalQuantity: number;
    items: LubricantRequestItem[];
    hub: string;
    companyName?: string;
    address?: string;
  } | null>(null);

  const { addToInquiry } = useInquiry();

  const selectedFoodGradeItems = selectedFluids.filter((f) => ATLAS_COPCO_FOOD_GRADE_ITEMS.includes(f));
  const isFoodGradeSubVisible = isFoodGradeExpanded || isFoodGradeHovered || selectedFoodGradeItems.length > 0;

  useEffect(() => {
    if (isOpen) {
      setIsFoodGradeExpanded(false);
      setIsFoodGradeHovered(false);
      if (initialBrand) {
        setSelectedBrand(initialBrand);
        if (initialFluids && initialFluids.length > 0) {
          setSelectedFluids(initialFluids);
          setStep(3);
        } else if (initialFluid) {
          setSelectedFluids([initialFluid]);
          setStep(3);
        } else {
          setSelectedFluids([]);
          setStep(initialBrand === 'OTHERS' ? 1 : 2);
        }
      } else {
        setSelectedBrand(null);
        setSelectedFluids([]);
        setStep(1);
      }
      setCustomBrand('');
      setCustomFluid('');
      setSubmitError(null);
      setCartFeedback(null);
      setSuccessTicket(null);
    }
  }, [isOpen, initialBrand, initialFluid, initialFluids]);

  if (!isOpen) return null;

  const handleSelectBrand = (brand: LubricantBrand) => {
    setSelectedBrand(brand);
    setIsFoodGradeExpanded(false);
    setIsFoodGradeHovered(false);
    setSelectedFluids([]);
    setCustomFluid('');
    if (brand === 'OTHERS') {
      setCustomBrand('');
    } else {
      setStep(2);
    }
  };

  const toggleFluid = (fluid: string) => {
    setSelectedFluids((prev) =>
      prev.includes(fluid) ? prev.filter((f) => f !== fluid) : [...prev, fluid]
    );
  };

  const handleSelectAll = (allFluids: string[]) => {
    const isAllSelected = allFluids.every((f) => selectedFluids.includes(f));
    if (isAllSelected) {
      setSelectedFluids([]);
    } else {
      setSelectedFluids(allFluids);
    }
  };

  const handleAddCustomFluid = () => {
    if (customFluid.trim()) {
      const formatted = `Other: ${customFluid.trim()}`;
      if (!selectedFluids.includes(formatted)) {
        setSelectedFluids((prev) => [...prev, formatted]);
      }
      setCustomFluid('');
    }
  };

  const getFluidSpec = (fluid: string) =>
    fluidSpecs[fluid] || { volume: '20L', quantity: 1 };

  const updateFluidSpec = (fluid: string, patch: Partial<{ volume: string; quantity: number }>) => {
    setFluidSpecs((prev) => {
      const current = prev[fluid] || { volume: '20L', quantity: 1 };
      return {
        ...prev,
        [fluid]: {
          volume: patch.volume ?? current.volume,
          quantity: patch.quantity !== undefined ? Math.max(1, Math.floor(patch.quantity) || 1) : current.quantity,
        },
      };
    });
  };

  const renderInlineQtyControls = (fluid: string) => {
    const spec = getFluidSpec(fluid);
    return (
      <div
        className="lub-inline-qty-bar"
        onClick={(e) => e.stopPropagation()}
      >
        <select
          className="lub-inline-pack-select"
          value={spec.volume}
          onChange={(e) => updateFluidSpec(fluid, { volume: e.target.value })}
          aria-label={`Packaging size for ${fluid}`}
        >
          {PACKAGING_OPTIONS.map((opt) => (
            <option key={opt.value} value={opt.value}>{opt.label}</option>
          ))}
        </select>
        <div className="lub-qty-stepper">
          <button
            type="button"
            className="lub-qty-btn"
            onClick={() => updateFluidSpec(fluid, { quantity: spec.quantity - 1 })}
            aria-label="Decrease quantity"
          >
            −
          </button>
          <input
            type="number"
            min={1}
            className="lub-qty-input"
            value={spec.quantity}
            onChange={(e) => updateFluidSpec(fluid, { quantity: Number(e.target.value) })}
            aria-label={`Quantity for ${fluid}`}
          />
          <button
            type="button"
            className="lub-qty-btn"
            onClick={() => updateFluidSpec(fluid, { quantity: spec.quantity + 1 })}
            aria-label="Increase quantity"
          >
            +
          </button>
        </div>
      </div>
    );
  };

  const handleAddSelectedToCart = () => {
    if (!selectedBrand || selectedFluids.length === 0) return;
    let totalUnits = 0;
    selectedFluids.forEach((fluid) => {
      const spec = getFluidSpec(fluid);
      totalUnits += spec.quantity;
      const brandSlug = selectedBrand.toLowerCase().replace(/\s+/g, '-');
      const fluidSlug = fluid.toLowerCase().replace(/[^a-z0-9]+/g, '-');
      const volSlug = spec.volume.toLowerCase().replace(/[^a-z0-9]+/g, '-');
      addToInquiry({
        id: `lub-${brandSlug}-${fluidSlug}-${volSlug}`,
        title: `${selectedBrand === 'OTHERS' ? '' : selectedBrand + ' '}${fluid} (${spec.volume})`,
        category: 'Lubricants',
        type: 'part',
        brand: selectedBrand,
        specSummary: `Packaging: ${spec.volume} • Factory Certified Lubricant`,
        quantity: spec.quantity,
      });
    });
    setCartFeedback(`Added ${selectedFluids.length} formulation(s) (${totalUnits} total unit${totalUnits === 1 ? '' : 's'}) to Yard Cart!`);
    setTimeout(() => setCartFeedback(null), 3000);
  };

  const effectiveBrand = selectedBrand === 'OTHERS' ? customBrand.trim() : (selectedBrand ?? '');
  const effectiveFluidSummary = selectedFluids.join(', ') || 'Standard Synthetic Fluid';
  const totalSelectedUnits = selectedFluids.reduce((sum, f) => sum + getFluidSpec(f).quantity, 0);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedBrand) return;

    if (selectedBrand === 'OTHERS' && !customBrand.trim()) {
      setSubmitError('Please specify the lubricant brand you need.');
      return;
    }
    if (selectedFluids.length === 0) {
      setSubmitError('Please select at least one fluid formulation from the list.');
      return;
    }
    if (!contactName.trim()) {
      setSubmitError('Contact person name is required.');
      return;
    }
    if (!companyName.trim()) {
      setSubmitError('Company or organization name is required.');
      return;
    }
    if (!address.trim()) {
      setSubmitError('Company address or site location is required.');
      return;
    }
    if (!email.trim() || !email.includes('@')) {
      setSubmitError('Valid corporate email address is required.');
      return;
    }
    if (!phone.trim()) {
      setSubmitError('Active phone number is required.');
      return;
    }

    const structuredItems: LubricantRequestItem[] = selectedFluids.map((f) => {
      const spec = getFluidSpec(f);
      return {
        fluid_type: f,
        volume: spec.volume,
        quantity: spec.quantity,
      };
    });
    const totalQuantity = structuredItems.reduce((sum, it) => sum + it.quantity, 0);
    const distinctVolumes = Array.from(new Set(structuredItems.map((it) => it.volume)));
    const volumeSummary =
      distinctVolumes.length === 1
        ? `${distinctVolumes[0]} (Qty: ${totalQuantity})`
        : `Mixed Packaging (${totalQuantity} units)`;

    const itemsBreakdownText = structuredItems
      .map((it) => `${it.quantity}x ${it.fluid_type} [${it.volume}]`)
      .join('; ');

    setIsSubmitting(true);
    setSubmitError(null);

    try {
      const res = await submitLubricantRequest({
        brand: effectiveBrand || selectedBrand,
        fluid_type: effectiveFluidSummary,
        volume: volumeSummary,
        quantity: totalQuantity,
        items: structuredItems,
        hub,
        company_name: companyName.trim(),
        address: address.trim(),
        email: email.trim(),
        phone: phone.trim(),
        notes: notes.trim()
          ? `Items: [${itemsBreakdownText}] | Contact: ${contactName.trim()} | Address: ${address.trim()} | ${notes.trim()}`
          : `Items: [${itemsBreakdownText}] | Contact: ${contactName.trim()} | Address: ${address.trim()}`,
      });

      const ticketRef = res.data?.id
        ? `LUB-${res.data.id.substring(0, 8).toUpperCase()}`
        : `LUB-${Math.floor(100000 + Math.random() * 900000)}`;

      setSuccessTicket({
        id: ticketRef,
        brand: effectiveBrand || selectedBrand,
        fluidType: effectiveFluidSummary,
        volume: volumeSummary,
        totalQuantity,
        items: structuredItems,
        hub,
        companyName: companyName.trim(),
        address: address.trim(),
      });

      setStep(4);
    } catch (err: any) {
      setSubmitError(err.message || 'Failed to submit quotation request. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const resetForm = () => {
    setStep(1);
    setSelectedBrand(null);
    setSelectedFluids([]);
    setFluidSpecs({});
    setCustomBrand('');
    setCustomFluid('');
    setCompanyName('');
    setAddress('');
    setContactName('');
    setEmail('');
    setPhone('');
    setNotes('');
    setSuccessTicket(null);
    setSubmitError(null);
    setCartFeedback(null);
  };

  const currentBrandConfig = selectedBrand ? BRAND_LUBRICANTS[selectedBrand] : null;
  const allSelectableItems = currentBrandConfig
    ? [
        ...currentBrandConfig.groups.flatMap((g) => g.items.filter((item) => !item.includes('Other'))),
        ...(selectedBrand === 'ATLAS COPCO' ? ATLAS_COPCO_FOOD_GRADE_ITEMS : [])
      ]
    : [];
  const areAllSelected = allSelectableItems.length > 0 && allSelectableItems.every((item) => selectedFluids.includes(item));

  return (
    <div className="lub-modal-overlay" onClick={onClose}>
      <div className="lub-modal-box" onClick={(e) => e.stopPropagation()}>
        {/* Header */}
        <div className="lub-modal-header">
          <div>
            <span className="lub-modal-badge">MANDTECH INDUSTRIAL FLUIDS</span>
            <h2 className="lub-modal-heading">
              {step === 1 && 'Select Equipment Manufacturer'}
              {step === 2 && `${selectedBrand === 'OTHERS' ? customBrand || 'Special Fluids' : selectedBrand} — Select Formulations`}
              {step === 3 && 'Request Quotation Details'}
              {step === 4 && 'Quotation Request Registered'}
            </h2>
          </div>
          <button className="lub-close-btn" onClick={onClose} aria-label="Close">
            <X size={20} />
          </button>
        </div>

        {/* Step Progress Stepper Bar */}
        {step < 4 && (
          <div className="lub-modal-stepper">
            <div className={`lub-stepper-step ${step >= 1 ? 'is-active' : ''} ${step > 1 ? 'is-done' : ''}`}>
              <span className="lub-stepper-num">1</span>
              <span className="lub-stepper-text">Manufacturer</span>
            </div>
            <div className="lub-stepper-line" />
            <div className={`lub-stepper-step ${step >= 2 ? 'is-active' : ''} ${step > 2 ? 'is-done' : ''}`}>
              <span className="lub-stepper-num">2</span>
              <span className="lub-stepper-text">Select Formulations</span>
            </div>
            <div className="lub-stepper-line" />
            <div className={`lub-stepper-step ${step >= 3 ? 'is-active' : ''}`}>
              <span className="lub-stepper-num">3</span>
              <span className="lub-stepper-text">Details &amp; Quote</span>
            </div>
          </div>
        )}

        {/* Modal Body */}
        <div className="lub-modal-body">
          {/* STEP 1: Select Brand */}
          {step === 1 && (
            <div className="lub-step-panel">
              <p className="lub-step-prompt">
                Select your compressor manufacturer to view certified lubricants and cooling fluids:
              </p>
              <div className="lub-brands-grid">
                {LUBRICANT_BRANDS.map((b) => (
                  <div
                    key={b.id}
                    className={`lub-brand-card ${selectedBrand === b.id ? 'lub-brand-card--selected' : ''}`}
                    onClick={() => handleSelectBrand(b.id)}
                    role="button"
                    tabIndex={0}
                  >
                    <div className="lub-brand-logo-box">
                      {b.id === 'OTHERS' ? (
                        <div className="lub-brand-others-icon">
                          <HelpCircle size={26} />
                          <span>OTHERS</span>
                        </div>
                      ) : (
                        <BrandLogo brand={b.id} size="md" />
                      )}
                    </div>
                    <span className="lub-brand-name">{b.name}</span>
                  </div>
                ))}
              </div>

              {/* Custom brand input when OTHERS selected */}
              {selectedBrand === 'OTHERS' && (
                <div className="lub-others-input-wrap">
                  <label className="lub-others-label">
                    Please specify the compressor brand / lubricant manufacturer: <span className="req">*</span>
                  </label>
                  <input
                    type="text"
                    className="lub-others-input"
                    placeholder="e.g. Kaeser, CompAir, Gardner Denver, Quincy..."
                    value={customBrand}
                    onChange={(e) => setCustomBrand(e.target.value)}
                    autoFocus
                  />
                  <button
                    type="button"
                    className="lub-others-continue-btn"
                    disabled={!customBrand.trim()}
                    onClick={() => { if (customBrand.trim()) setStep(2); }}
                  >
                    Continue to Formulations <ArrowRight size={15} />
                  </button>
                </div>
              )}
            </div>
          )}

          {/* STEP 2: Fluid Selection (List with Checkboxes & Multi-select & Add to Cart) */}
          {step === 2 && selectedBrand && (
            <div className="lub-step-panel">
              {/* Selected Brand Quick Bar */}
              <div className="lub-selected-bar">
                <div className="lub-selected-info">
                  <span className="lub-sel-lbl">Selected Brand:</span>
                  <span className="lub-sel-badge">
                    {selectedBrand === 'OTHERS' ? (
                      <HelpCircle size={16} />
                    ) : (
                      <BrandLogo brand={selectedBrand} size="sm" />
                    )}
                    <strong>{selectedBrand === 'OTHERS' ? customBrand : selectedBrand}</strong>
                  </span>
                </div>
                <button
                  type="button"
                  className="lub-change-brand-btn"
                  onClick={() => {
                    setIsFoodGradeExpanded(false);
                    setIsFoodGradeHovered(false);
                    setStep(1);
                  }}
                >
                  Change Brand
                </button>
              </div>

              {/* Multi-Selection Control Toolbar */}
              <div className="lub-list-toolbar">
                    <div className="lub-list-toolbar-left">
                      <button
                        type="button"
                        className="lub-btn-select-all"
                        onClick={() => handleSelectAll(allSelectableItems)}
                      >
                        {areAllSelected ? <CheckSquare size={16} color="#15803d" /> : <Square size={16} />}
                        <span>{areAllSelected ? 'Deselect All' : `Select All (${allSelectableItems.length})`}</span>
                      </button>
                      <span className="lub-selection-counter">
                        <strong>{selectedFluids.length}</strong> formulation{selectedFluids.length === 1 ? '' : 's'} selected
                      </span>
                    </div>

                    <div className="lub-list-toolbar-right">
                      <button
                        type="button"
                        className="lub-btn-toolbar-cart"
                        disabled={selectedFluids.length === 0}
                        onClick={handleAddSelectedToCart}
                        title="Add all selected items to Yard Cart"
                      >
                        <ShoppingCart size={15} />
                        <span>Add to Cart ({selectedFluids.length})</span>
                      </button>
                      <button
                        type="button"
                        className="lub-btn-toolbar-proceed"
                        disabled={selectedFluids.length === 0}
                        onClick={() => setStep(3)}
                      >
                        <span>Proceed to Quote</span>
                        <ArrowRight size={15} />
                      </button>
                    </div>
                  </div>

                  {cartFeedback && (
                    <div className="lub-cart-toast-banner">
                      <CheckCircle2 size={16} color="#15803d" />
                      <span>{cartFeedback}</span>
                    </div>
                  )}

                  {/* Formulations Organized as a Clean List */}
                  <div className="lub-fluids-list-wrapper">
                    {currentBrandConfig?.groups.map((group, gIdx) => (
                      <div key={gIdx} className="lub-modal-fluid-group">
                        <div className="lub-list-group-header">
                          <span className="lub-mfg-title">{group.group || 'Available Formulations'}</span>
                          <span className="lub-group-sub-count">{group.items.length} options</span>
                        </div>

                        <div className="lub-modal-fluid-list">
                          {group.items.map((item, iIdx) => {
                            const isOther = item.includes('Other') || item.includes('Specify');
                            const isSelected = selectedFluids.includes(item);

                            if (isOther) {
                              return (
                                <React.Fragment key={iIdx}>
                                  {/* In ATLAS COPCO, insert Food Grade expandable card right before Other */}
                                  {selectedBrand === 'ATLAS COPCO' && (
                                    <div
                                      className={`lub-fg-accordion-container ${isFoodGradeSubVisible ? 'is-visible' : ''}`}
                                      onMouseEnter={() => setIsFoodGradeHovered(true)}
                                      onMouseLeave={() => setIsFoodGradeHovered(false)}
                                    >
                                      <div
                                        className={`lub-fluid-list-row row-food-grade-cta ${selectedFoodGradeItems.length > 0 ? 'row-selected' : ''}`}
                                        onClick={() => setIsFoodGradeExpanded((prev) => !prev)}
                                        role="button"
                                        tabIndex={0}
                                        title="Click or hover to view Food Grade sub-options"
                                      >
                                        <div className="lub-row-check-box">
                                          {selectedFoodGradeItems.length > 0 ? (
                                            <CheckSquare size={18} className="check-icon-active" />
                                          ) : (
                                            <Sparkles size={18} color="#15803d" />
                                          )}
                                        </div>
                                        <div className="lub-row-details">
                                          <div className="lub-row-name-line">
                                            <span className="lub-row-item-name">Food Grade</span>
                                            <span className="lub-fcc-badge food-grade">
                                              {selectedFoodGradeItems.length > 0
                                                ? `${selectedFoodGradeItems.length} Selected`
                                                : '4 Sub-Options (Click or Hover)'}
                                            </span>
                                          </div>
                                          <span className="lub-row-item-sub">
                                            {selectedFoodGradeItems.length > 0
                                              ? selectedFoodGradeItems.map((f) => f.replace(/^Food Grade - /, '')).join(', ')
                                              : 'NSF H1 non-toxic synthetic lubricants. Click or hover to view sub-options.'}
                                          </span>
                                        </div>
                                        <div className="lub-food-grade-arrow-btn">
                                          <span>{isFoodGradeSubVisible ? 'Hide Sub-Options' : 'View Sub-Options'}</span>
                                          <ChevronDown
                                            size={15}
                                            style={{
                                              transform: isFoodGradeSubVisible ? 'rotate(180deg)' : 'rotate(0deg)',
                                              transition: 'transform 0.2s ease',
                                            }}
                                          />
                                        </div>
                                      </div>

                                      {/* 4 Food Grade Sub-Options: visible only when clicked or hovered over */}
                                      {isFoodGradeSubVisible && (
                                        <div className="lub-fg-sub-options-box">
                                          <div className="lub-fg-sub-box-title">
                                            <span>SELECT NSF H1 FOOD GRADE FLUID(S):</span>
                                          </div>
                                          <div className="lub-fg-sub-items-grid">
                                            {ATLAS_COPCO_FOOD_GRADE_ITEMS.map((subItem, sIdx) => {
                                              const isSubSelected = selectedFluids.includes(subItem);
                                              const displayName = subItem.replace(/^Food Grade - /, '');
                                              return (
                                                <div
                                                  key={sIdx}
                                                  className={`lub-fg-sub-card ${isSubSelected ? 'sub-card-selected' : ''}`}
                                                  onClick={(e) => {
                                                    e.stopPropagation();
                                                    toggleFluid(subItem);
                                                  }}
                                                  role="button"
                                                  tabIndex={0}
                                                >
                                                  <div className="lub-sub-card-check">
                                                    {isSubSelected ? (
                                                      <CheckSquare size={16} className="check-icon-active" />
                                                    ) : (
                                                      <Square size={16} className="check-icon-idle" />
                                                    )}
                                                  </div>
                                                  <div className="lub-sub-card-info">
                                                    <span className="lub-sub-card-title">{displayName}</span>
                                                    <span className="lub-sub-card-desc">Food-grade synthetic compressor oil • NSF H1 Certified</span>
                                                    {isSubSelected && renderInlineQtyControls(subItem)}
                                                  </div>
                                                  {!isSubSelected && <span className="lub-sub-card-tag">20L • 209L</span>}
                                                </div>
                                              );
                                            })}
                                          </div>
                                        </div>
                                      )}
                                    </div>
                                  )}

                                  <div className="lub-fluid-row-custom">
                                    <span className="lub-row-custom-label">Need a specific part number or unlisted grade?</span>
                                    <div className="lub-row-custom-inputs">
                                      <input
                                        type="text"
                                        className="lub-others-input"
                                        placeholder="e.g. Sullair 250022-669, Atlas Copco 2901 0522 00, ISO VG 68..."
                                        value={customFluid}
                                        onChange={(e) => setCustomFluid(e.target.value)}
                                      />
                                      <button
                                        type="button"
                                        className="lub-btn-add-custom"
                                        disabled={!customFluid.trim()}
                                        onClick={handleAddCustomFluid}
                                      >
                                        + Add to List
                                      </button>
                                    </div>
                                    {selectedFluids.filter((f) => f.startsWith('Other: ')).map((customItem) => (
                                      <div
                                        key={customItem}
                                        className="lub-fluid-list-row row-selected"
                                        style={{ marginTop: '8px' }}
                                        onClick={() => toggleFluid(customItem)}
                                        role="button"
                                        tabIndex={0}
                                      >
                                        <div className="lub-row-check-box">
                                          <CheckSquare size={18} className="check-icon-active" />
                                        </div>
                                        <div className="lub-row-details">
                                          <div className="lub-row-name-line">
                                            <span className="lub-row-item-name">{customItem}</span>
                                            <span className="lub-fcc-badge custom">Custom Grade</span>
                                          </div>
                                          {renderInlineQtyControls(customItem)}
                                        </div>
                                      </div>
                                    ))}
                                  </div>
                                </React.Fragment>
                              );
                            }

                            return (
                              <div
                                key={iIdx}
                                className={`lub-fluid-list-row ${isSelected ? 'row-selected' : ''}`}
                                onClick={() => toggleFluid(item)}
                                role="button"
                                tabIndex={0}
                              >
                                <div className="lub-row-check-box">
                                  {isSelected ? (
                                    <CheckSquare size={18} className="check-icon-active" />
                                  ) : (
                                    <Square size={18} className="check-icon-idle" />
                                  )}
                                </div>

                                <div className="lub-row-details">
                                  <div className="lub-row-name-line">
                                    <span className="lub-row-item-name">{item}</span>
                                    <span className="lub-fcc-badge factory">OEM Factory</span>
                                  </div>
                                  <span className="lub-row-item-sub">
                                    Factory OEM formulated synthetic fluid. Extended thermal durability.
                                  </span>
                                  {isSelected && renderInlineQtyControls(item)}
                                </div>

                                {!isSelected && (
                                  <div className="lub-row-specs-tag">
                                    <span>20L • 209L</span>
                                  </div>
                                )}
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    ))}
                  </div>

                  {/* Bottom Nav Bar */}
                  <div className="lub-modal-nav-bar">
                    <button
                      type="button"
                      className="lub-btn-back"
                      onClick={() => setStep(1)}
                    >
                      <ArrowLeft size={16} />
                      <span>Back to Manufacturers</span>
                    </button>
                    <div style={{ display: 'flex', gap: '8px' }}>
                      <button
                        type="button"
                        className="lub-btn-toolbar-cart"
                        disabled={selectedFluids.length === 0}
                        onClick={handleAddSelectedToCart}
                      >
                        <ShoppingCart size={15} />
                        <span>Add to Cart ({selectedFluids.length})</span>
                      </button>
                      <button
                        type="button"
                        className="lub-btn-toolbar-proceed"
                        disabled={selectedFluids.length === 0}
                        onClick={() => setStep(3)}
                      >
                        <span>Proceed to Quote ({selectedFluids.length})</span>
                        <ArrowRight size={15} />
                      </button>
                    </div>
                  </div>
            </div>
          )}

          {/* STEP 3: Request For Quote Form */}
          {step === 3 && selectedBrand && (
            <form onSubmit={handleSubmit} className="lub-step-panel">
              {/* Locked Selection Banner with Multiple Fluid Pills */}
              <div className="lub-locked-selection-banner">
                <div className="lub-locked-col">
                  <span className="lub-locked-label">Manufacturer</span>
                  <span className="lub-locked-val">
                    {selectedBrand === 'OTHERS' ? customBrand : selectedBrand}
                  </span>
                </div>
                <div className="lub-locked-sep" />
                <div className="lub-locked-col" style={{ flex: 3 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <span className="lub-locked-label">
                      Selected Formulations ({selectedFluids.length})
                    </span>
                    <button
                      type="button"
                      className="lub-locked-change"
                      onClick={() => setStep(2)}
                    >
                      Change / Add More
                    </button>
                  </div>
                  <div className="lub-locked-fluids-pill-wrap">
                    {selectedFluids.map((fluid, fIdx) => (
                      <span key={fIdx} className="lub-locked-pill">
                        {fluid}
                      </span>
                    ))}
                  </div>
                </div>
              </div>

              {submitError && (
                <div className="lub-error-banner">
                  <AlertCircle size={16} />
                  <span>{submitError}</span>
                </div>
              )}

              {/* Per-Fluid Packaging Size & Quantity Breakdown */}
              <div className="lub-step3-items-card">
                <div className="lub-step3-items-head">
                  <span className="lub-field-label" style={{ margin: 0 }}>
                    <Package size={14} /> Packaging Size &amp; Quantity per Fluid <span className="req">*</span>
                  </span>
                  <span className="lub-step3-total-badge">
                    Total: {totalSelectedUnits} unit{totalSelectedUnits === 1 ? '' : 's'}
                  </span>
                </div>
                <div className="lub-step3-items-list">
                  {selectedFluids.map((fluid) => (
                    <div key={fluid} className="lub-step3-item-row">
                      <span className="lub-step3-item-name">{fluid}</span>
                      {renderInlineQtyControls(fluid)}
                    </div>
                  ))}
                </div>
              </div>

              <div className="lub-form-grid">
                {/* Company Name */}
                <div className="lub-field">
                  <label className="lub-field-label">
                    <Building size={14} /> Company Name <span className="req">*</span>
                  </label>
                  <input
                    type="text"
                    className="lub-input"
                    placeholder="e.g. Niger Delta Gas &amp; Refining"
                    value={companyName}
                    onChange={(e) => setCompanyName(e.target.value)}
                    required
                  />
                </div>

                {/* Company Address */}
                <div className="lub-field">
                  <label className="lub-field-label">
                    <MapPin size={14} /> Company Address / Site Location <span className="req">*</span>
                  </label>
                  <input
                    type="text"
                    className="lub-input"
                    placeholder="e.g. NLNG Plant, Bonny Island, Rivers State"
                    value={address}
                    onChange={(e) => setAddress(e.target.value)}
                    required
                  />
                </div>

                {/* Contact Person */}
                <div className="lub-field">
                  <label className="lub-field-label">
                    Contact Person Name <span className="req">*</span>
                  </label>
                  <input
                    type="text"
                    className="lub-input"
                    placeholder="e.g. Engr. Michael Okon"
                    value={contactName}
                    onChange={(e) => setContactName(e.target.value)}
                    required
                  />
                </div>

                {/* Email */}
                <div className="lub-field">
                  <label className="lub-field-label">
                    <Mail size={14} /> Corporate Email Address <span className="req">*</span>
                  </label>
                  <input
                    type="email"
                    className="lub-input"
                    placeholder="e.g. maintenance@ndgas.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                  />
                </div>

                {/* Phone */}
                <div className="lub-field">
                  <label className="lub-field-label">
                    <Phone size={14} /> Active Phone Number <span className="req">*</span>
                  </label>
                  <input
                    type="tel"
                    className="lub-input"
                    placeholder="e.g. 0803 456 7890"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    required
                  />
                </div>

                {/* Delivery Hub */}
                <div className="lub-field">
                  <label className="lub-field-label">
                    <MapPin size={14} /> Mobilization Yard / Delivery Hub
                  </label>
                  <select
                    className="lub-select"
                    value={hub}
                    onChange={(e) => setHub(e.target.value)}
                  >
                    <option value="Port Harcourt HQ (Elelenwo Ops Yard)">Port Harcourt HQ (Elelenwo Ops Yard)</option>
                    <option value="Lagos Hub (16 Oshuketan Street)">Lagos Hub (16 Oshuketan Street)</option>
                    <option value="Abuja Hub (Camp David Garden Estate, Karsana)">Abuja Hub (Camp David Garden Estate, Karsana)</option>
                    <option value="Direct Site Delivery (Nationwide)">Direct Site Delivery (Nationwide)</option>
                  </select>
                </div>
              </div>

              {/* Notes */}
              <div className="lub-field" style={{ marginTop: '14px' }}>
                <label className="lub-field-label">
                  Compressor Model or Specific Operating Conditions (Optional)
                </label>
                <textarea
                  className="lub-textarea"
                  rows={2}
                  placeholder="e.g. Operating on GA75 VSD+, ambient temperature ~38°C, or require MSDS and Certificate of Analysis..."
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                />
              </div>

              {/* Actions */}
              <div className="lub-form-actions">
                <button
                  type="button"
                  className="lub-btn-back"
                  onClick={() => setStep(2)}
                  disabled={isSubmitting}
                >
                  <ArrowLeft size={16} /> Back to Formulations
                </button>
                <button
                  type="submit"
                  className="lub-btn-submit"
                  disabled={isSubmitting}
                >
                  {isSubmitting ? 'Submitting...' : `Submit Quotation Request (${totalSelectedUnits} unit${totalSelectedUnits === 1 ? '' : 's'})`}
                  {!isSubmitting && <ArrowRight size={16} />}
                </button>
              </div>
            </form>
          )}

          {/* STEP 4: Success Screen */}
          {step === 4 && successTicket && (
            <div className="lub-success-view">
              <div style={{ display: 'flex', justifyContent: 'center', marginBottom: '14px' }}>
                <MandtechLogo height={32} />
              </div>
              <div className="lub-success-icon-wrap">
                <CheckCircle2 size={52} className="lub-check-icon" />
              </div>
              <h3 className="lub-success-heading">Quotation Request Registered</h3>
              <p className="lub-success-text">
                Your request for <strong>{successTicket.brand}</strong> (<em>{successTicket.fluidType}</em>) has been logged. Our fluids specialist will send formal pricing and delivery ETA within 2 hours.
              </p>

              <div className="lub-ticket-box">
                <div className="lub-ticket-header">
                  <span>TRACKING REFERENCE</span>
                  <strong>{successTicket.id}</strong>
                </div>
                <div className="lub-ticket-row">
                  <span>Manufacturer:</span>
                  <strong>{successTicket.brand}</strong>
                </div>
                <div className="lub-ticket-row">
                  <span>Formulation(s):</span>
                  <strong>
                    {successTicket.items && successTicket.items.length > 0
                      ? successTicket.items.map((it) => `${it.quantity}× ${it.fluid_type} (${it.volume})`).join(', ')
                      : successTicket.fluidType}
                  </strong>
                </div>
                <div className="lub-ticket-row">
                  <span>Total Quantity:</span>
                  <strong>{successTicket.totalQuantity} unit(s) — {successTicket.volume}</strong>
                </div>
                {successTicket.companyName && (
                  <div className="lub-ticket-row">
                    <span>Company:</span>
                    <strong>{successTicket.companyName}</strong>
                  </div>
                )}
                {successTicket.address && (
                  <div className="lub-ticket-row">
                    <span>Delivery Address:</span>
                    <strong>{successTicket.address}</strong>
                  </div>
                )}
                <div className="lub-ticket-row">
                  <span>Dispatch Hub:</span>
                  <strong>{successTicket.hub}</strong>
                </div>
              </div>

              <div className="lub-success-actions">
                <button
                  type="button"
                  className="lub-btn-new-request"
                  onClick={resetForm}
                >
                  <RotateCcw size={16} /> Request Another Formulation
                </button>
                <button
                  type="button"
                  className="lub-btn-close-final"
                  onClick={onClose}
                >
                  Close Window
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
