import { useState, useEffect } from 'react';
import {
  ArrowRight, Sparkles
} from 'lucide-react';
import CompressorQuoteModal, { type CompressorType } from '../components/CompressorQuoteModal';
import './EquipmentSalesPage.css';

// Assets
import compressorHero from '../assets/compressor_hero.jpg';
import electricImg from '../assets/electric_compressor.jpg';
import dieselImg from '../assets/diesel_compressor.jpg';


interface EquipmentSalesPageProps {
  initialType?: CompressorType | null;
  onNavigateToCart?: () => void;
}

export default function EquipmentSalesPage({ initialType, onNavigateToCart }: EquipmentSalesPageProps) {
  // Modal State
  const [modalOpen, setModalOpen] = useState(false);
  const [modalType, setModalType] = useState<CompressorType | null>(initialType || null);

  // Sync initialType from props if passed
  useEffect(() => {
    if (initialType) {
      setModalType(initialType);
      setModalOpen(true);
    }
  }, [initialType]);

  const handleOpenModal = (type?: CompressorType) => {
    setModalType(type || null);
    setModalOpen(true);
  };

  return (
    <div className="equip-sales-page">

      {/* Embedded Compressor Quote Modal (Type -> Brand(s) -> Condition -> Add to Cart / Request Quote) */}
      <CompressorQuoteModal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        initialType={modalType}
        onNavigateToCart={() => {
          setModalOpen(false);
          if (onNavigateToCart) onNavigateToCart();
        }}
      />


      {/* Hero Header */}
      <section className="clean-hero-section">
        <img src={compressorHero} alt="Industrial Air Compressors" className="clean-hero-bg-img" />
        <div className="clean-hero-overlay" />
        <div className="container clean-hero-content">
          <div className="clean-hero-badge">
            <Sparkles size={13} />
            <span>OEM CERTIFIED INDUSTRIAL FLEET</span>
          </div>
          <h1 className="clean-hero-title">Industrial Air Compressors</h1>
          <p className="clean-hero-subtitle">
            Formal quotations for stationary electric and mobile diesel rotary screw compressors from leading OEM brands.
          </p>
          <div className="clean-hero-action">
            <button
              type="button"
              className="clean-btn-primary"
              onClick={() => handleOpenModal()}
            >
              <span>REQUEST A FORMAL QUOTATION</span>
              <ArrowRight size={16} />
            </button>
          </div>
        </div>
      </section>

      {/* Configuration Cards */}
      <section className="container compact-section">
        <div className="compact-section-header">
          <h2 className="compact-section-title">Select Compressor Configuration</h2>
          <p className="compact-section-subtitle">Click either configuration to select your OEM brand, condition, and add to cart or request a quote</p>
        </div>

        <div className="clean-type-grid">
          {/* Electric Card */}
          <div
            className="clean-type-card electric-card"
            role="button"
            tabIndex={0}
            onClick={() => handleOpenModal('ELECTRIC AIR COMPRESSOR')}
            onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') handleOpenModal('ELECTRIC AIR COMPRESSOR'); }}
          >
            <div className="clean-card-img-box">
              <img src={electricImg} alt="Electric Air Compressor" className="clean-card-img" />
            </div>
            <div className="clean-card-body">
              <span className="clean-card-tag electric">STATIONARY INDUSTRIAL FLEET</span>
              <h3 className="clean-card-title">ELECTRIC AIR COMPRESSOR</h3>
              <p className="clean-card-desc">
                High-efficiency 400V 3-Phase rotary screw systems with variable speed drive (VSD).
              </p>
              <div className="clean-card-actions-row">
                <div className="clean-card-action">
                  <span>Configure Electric Quote &amp; Cart</span>
                  <ArrowRight size={16} />
                </div>
              </div>
            </div>
          </div>

          {/* Diesel Card */}
          <div
            className="clean-type-card diesel-card"
            role="button"
            tabIndex={0}
            onClick={() => handleOpenModal('DIESEL AIR COMPRESSOR')}
            onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') handleOpenModal('DIESEL AIR COMPRESSOR'); }}
          >
            <div className="clean-card-img-box">
              <img src={dieselImg} alt="Diesel Air Compressor" className="clean-card-img" />
            </div>
            <div className="clean-card-body">
              <span className="clean-card-tag diesel">PORTABLE FIELD FLEET</span>
              <h3 className="clean-card-title">DIESEL AIR COMPRESSOR</h3>
              <p className="clean-card-desc">
                Heavy-duty portable units with CAT, Cummins, or Deutz diesel engines for remote jobsites.
              </p>
              <div className="clean-card-actions-row">
                <div className="clean-card-action diesel">
                  <span>Configure Diesel Quote &amp; Cart</span>
                  <ArrowRight size={16} />
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
