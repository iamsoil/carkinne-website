"use client";

import { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { supabase } from '@/lib/supabase';
import { formatNPR } from '@/utils/format';
import { useCompare } from '@/contexts/CompareContext';
import SEO from '@/components/SEO';

function useMapEffect(effect: () => void | (() => void), deps: any[]) {
  const isInitialMount = useRef(true);

  useEffect(() => {
    if (isInitialMount.current) {
      isInitialMount.current = false;
      return;
    }
    return effect();
  }, deps);
}

function calcEMI(principal: number, rate: number, months: number): number {
  if (!principal || !rate || !months) return 0;
  const r = rate / 12 / 100;
  return (principal * r * Math.pow(1 + r, months)) / (Math.pow(1 + r, months) - 1);
}

function InlineEmiCalculator({ price, carName }: { price: number, carName: string }) {
  const [downPct, setDownPct] = useState(10);
  const [tenure, setTenure] = useState(5);
  const [rate, setRate] = useState(10.5);
  const [isMobile, setIsMobile] = useState(window.innerWidth < 768);

  useEffect(() => {
    const handleResize = () => setIsMobile(window.innerWidth < 768);
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  const downPayment = Math.round((price * downPct) / 100);
  const loanAmount = price - downPayment;
  const months = tenure * 12;
  const emi = calcEMI(loanAmount, rate, months);
  const totalPayment = emi * months;
  const totalInterest = totalPayment - loanAmount;

  return (
    <div style={{
      fontFamily: '-apple-system, BlinkMacSystemFont, "SF Pro Display", sans-serif',
    }}>
      <style>{`
        input[type='range'] {
          -webkit-appearance: auto;
          accent-color: #e8531a;
          height: 4px;
          cursor: pointer;
        }
        input.no-spinner::-webkit-inner-spin-button,
        input.no-spinner::-webkit-outer-spin-button {
          -webkit-appearance: none;
          margin: 0;
        }
        input.no-spinner {
          -moz-appearance: textfield;
        }
      `}</style>
      <div style={{
        display: 'grid',
        gridTemplateColumns: isMobile ? '1fr' : '1fr 1fr',
        gap: '24px',
      }}>
        {/* Left - inputs */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>

          {/* Down Payment */}
          <div>
            <div style={{
              fontSize: '11px', fontWeight: '700',
              color: '#6e6e73', textTransform: 'uppercase',
              letterSpacing: '1px', marginBottom: '10px',
            }}>
              Down Payment
            </div>
            <input
              type="text"
              inputMode="numeric"
              min={10}
              max={50}
              value={downPct}
              onChange={e => setDownPct(Math.min(50, Math.max(10, parseInt(e.target.value) || 10)))}
              className="no-spinner"
              style={{
                width: '100%',
                border: '1px solid #d2d2d7',
                borderRadius: '8px',
                padding: '10px 12px',
                fontSize: '13px',
                fontFamily: 'inherit',
                outline: 'none',
                boxSizing: 'border-box' as const,
              }}
              onFocus={e => e.target.style.borderColor = '#e8531a'}
              onBlur={e => e.target.style.borderColor = '#d2d2d7'}
            />
            <div style={{ fontSize: '11px', color: '#6e6e73', marginTop: '4px' }}>
              Enter percentage between 10–50%
            </div>
          </div>

          {/* Tenure */}
          <div>
            <div style={{
              fontSize: '11px', fontWeight: '700',
              color: '#6e6e73', textTransform: 'uppercase',
              letterSpacing: '1px', marginBottom: '10px',
            }}>
              Loan Tenure
            </div>
            <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
              {[1, 2, 3, 4, 5, 6, 7].map(yr => (
                <button
                  key={yr}
                  onClick={() => setTenure(yr)}
                  style={{
                    padding: '6px 14px',
                    borderRadius: '100px',
                    fontSize: '13px',
                    fontWeight: '500',
                    cursor: 'pointer',
                    border: '1px solid',
                    borderColor: tenure === yr ? '#e8531a' : '#d2d2d7',
                    background: tenure === yr ? '#e8531a' : '#fff',
                    color: tenure === yr ? '#fff' : '#1d1d1f',
                    transition: 'all 0.2s',
                    fontFamily: 'inherit',
                  }}
                >
                  {yr}yr
                </button>
              ))}
            </div>
          </div>

          {/* Interest Rate */}
          <div>
            <div style={{
              fontSize: '11px', fontWeight: '700',
              color: '#6e6e73', textTransform: 'uppercase',
              letterSpacing: '1px', marginBottom: '10px',
            }}>
              Interest Rate
            </div>
            <div style={{ display: 'flex', alignItems: 'center' }}>
              <button
                onClick={() => setRate(r => Math.max(8, Math.round((r - 0.25) * 100) / 100))}
                style={{
                  width: '36px', height: '40px',
                  border: '1px solid #d2d2d7',
                  borderRadius: '8px 0 0 8px',
                  background: '#fff', fontSize: '16px',
                  cursor: 'pointer', fontFamily: 'inherit',
                }}
              >−</button>
              <div style={{
                padding: '8px 20px',
                border: '1px solid #d2d2d7',
                borderLeft: 'none', borderRight: 'none',
                fontSize: '15px', fontWeight: '600',
                minWidth: '70px', textAlign: 'center',
              }}>
                {rate}%
              </div>
              <button
                onClick={() => setRate(r => Math.min(18, Math.round((r + 0.25) * 100) / 100))}
                style={{
                  width: '36px', height: '40px',
                  border: '1px solid #d2d2d7',
                  borderRadius: '0 8px 8px 0',
                  background: '#fff', fontSize: '16px',
                  cursor: 'pointer', fontFamily: 'inherit',
                }}
              >+</button>
            </div>
            <div style={{
              fontSize: '11px', color: '#6e6e73', marginTop: '6px',
            }}>
              Nepal bank average: 10–11%
            </div>
          </div>
        </div>

        {/* Right - results */}
        <div style={{
          background: '#fff8f5',
          border: '1.5px solid #e8531a',
          borderRadius: '16px',
          padding: '24px',
        }}>
          <div style={{
            fontSize: '11px', fontWeight: '700',
            color: '#6e6e73', textTransform: 'uppercase',
            letterSpacing: '1px', marginBottom: '8px',
          }}>
            Monthly EMI
          </div>
          <div style={{
            fontSize: '36px', fontWeight: '800',
            color: '#e8531a', letterSpacing: '-1px',
            marginBottom: '4px',
          }}>
            {formatNPR(Math.round(emi))}
          </div>
          <div style={{
            fontSize: '13px', color: '#6e6e73',
            marginBottom: '20px',
          }}>
            per month for {tenure} years
          </div>

          <div style={{
            height: '1px', background: '#fde8da',
            marginBottom: '16px',
          }} />

          {[
            ['Car Price', formatNPR(price)],
            ['Down Payment', formatNPR(downPayment)],
            ['Loan Amount', formatNPR(loanAmount)],
            ['Interest Rate', `${rate}%`],
            ['Total Interest', formatNPR(Math.round(totalInterest))],
            ['Total Payment', formatNPR(Math.round(totalPayment))],
          ].map(([label, value], i) => (
            <div key={i} style={{
              display: 'flex',
              justifyContent: 'space-between',
              padding: '5px 0',
              fontSize: '13px',
              borderBottom: i < 5 ? '1px solid #fde8da' : 'none',
            }}>
              <span style={{ color: '#6e6e73' }}>{label}</span>
              <span style={{
                color: label === 'Total Payment' ? '#e8531a' : '#1d1d1f',
                fontWeight: label === 'Total Payment' ? '700' : '500',
              }}>
                {value}
              </span>
            </div>
          ))}

          <div style={{
            marginTop: '16px',
            padding: '10px 12px',
            background: 'white',
            border: '1px solid #fde8da',
            borderRadius: '8px',
            fontSize: '11px',
            color: '#6e6e73',
            lineHeight: 1.6,
          }}>
            <span style={{ fontWeight: '700', color: '#e8531a' }}>Disclaimer: </span>
            Indicative estimates only. Actual rates may vary per bank policy and NRB regulations.
          </div>
        </div>
      </div>
    </div>
  )
}

function ShowroomsMap({ showrooms }: { showrooms: any[] }) {
  const mapRef = useRef<any>(null)
  const mapInstanceRef = useRef<any>(null)
  const markersRef = useRef<Record<string, any>>({})

  useMapEffect(() => {
    if (typeof window === 'undefined') return
    if (mapInstanceRef.current) return

    const L = (window as any).L
    if (!L) {
      // Load Leaflet if not present
      const link = document.createElement('link')
      link.rel = 'stylesheet'
      link.href = 'https://unpkg.com/leaflet@1.9.4/dist/leaflet.css'
      document.head.appendChild(link)

      const script = document.createElement('script')
      script.src = 'https://unpkg.com/leaflet@1.9.4/dist/leaflet.js'
      script.onload = () => initMap()
      document.head.appendChild(script)
    } else {
      initMap()
    }

    function initMap() {
      if (!mapRef.current || mapInstanceRef.current) return
      const L = (window as any).L

      const map = L.map(mapRef.current, {
        center: [27.7172, 85.3240],
        zoom: 12,
        zoomControl: true,
      })

      L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        attribution: '© OpenStreetMap contributors'
      }).addTo(map)

      mapInstanceRef.current = map

      if (showrooms.length > 0) {
        addMarkers(map, L)
      }
    }

    function addMarkers(map: any, L: any) {
      const validShowrooms = showrooms.filter(s => s.lat && s.lng)
      if (validShowrooms.length === 0) return

      validShowrooms.forEach(showroom => {
        const markerHtml = `
          <div style="
            width:32px; height:32px;
            background:#e8531a;
            border-radius:50% 50% 50% 0;
            transform:rotate(-45deg);
            border:2px solid white;
            box-shadow:0 2px 8px rgba(0,0,0,0.3);
            display:flex; align-items:center; justify-content:center;
          ">
            <div style="transform:rotate(45deg); color:white; font-size:12px;">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="white" stroke-width="2.5">
                <path d="M3 22h18M6 18v-7M10 18v-7M14 18v-7M18 18v-7M12 2L2 7h20L12 2z"/>
              </svg>
            </div>
          </div>
        `

        const icon = L.divIcon({
          html: markerHtml,
          iconSize: [32, 32],
          iconAnchor: [16, 32],
          popupAnchor: [0, -36],
          className: '',
        })

        const marker = L.marker([showroom.lat, showroom.lng], { icon })
          .addTo(map)
          .bindPopup(`
            <div style="font-family:-apple-system,sans-serif;min-width:180px;">
              <div style="font-weight:700;font-size:14px;color:#1d1d1f;margin-bottom:4px;">
                ${showroom.name}
              </div>
              <div style="font-size:12px;color:#6e6e73;margin-bottom:6px;">
                ${showroom.address || ''}
              </div>
              ${showroom.phone ? `
                <div style="font-size:12px;color:#e8531a;font-weight:600;">
                  ${showroom.phone}
                </div>
              ` : ''}
              ${showroom.working_hours ? `
                <div style="font-size:11px;color:#6e6e73;margin-top:4px;">
                  ${showroom.working_hours}
                </div>
              ` : ''}
              <a href="https://www.google.com/maps/dir/?api=1&destination=${showroom.lat},${showroom.lng}"
                target="_blank"
                style="
                  display:inline-block;margin-top:8px;
                  background:#e8531a;color:white;
                  padding:4px 12px;border-radius:6px;
                  font-size:11px;font-weight:700;
                  text-decoration:none;
                ">
                Directions
              </a>
            </div>
          `)

        markersRef.current[showroom.id] = marker
      })

      // Fit map to all markers
      if (validShowrooms.length === 1) {
        map.setView([validShowrooms[0].lat, validShowrooms[0].lng], 14)
      } else {
        const group = L.featureGroup(
          validShowrooms.map(s => L.marker([s.lat, s.lng]))
        )
        map.fitBounds(group.getBounds().pad(0.2))
      }
    }

    return () => {
      if (mapInstanceRef.current) {
        mapInstanceRef.current.remove()
        mapInstanceRef.current = null
      }
    }
  }, [showrooms])

  return (
    <div
      ref={mapRef}
      style={{ height: '320px', width: '100%', borderRadius: '0 0 16px 16px' }}
    />
  )
}

const IconHeart = ({ filled }: { filled?: boolean }) => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill={filled ? '#e8531a' : 'none'} stroke={filled ? '#e8531a' : 'currentColor'} strokeWidth="2">
    <path d="M20.84 4.61a5.5 5.5 0 00-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 00-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 000-7.78z"/>
  </svg>
)

const IconShare = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
    <circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/>
    <line x1="8.59" y1="13.51" x2="15.42" y2="17.49"/><line x1="15.41" y1="6.51" x2="8.59" y2="10.49"/>
  </svg>
)

const IconChevron = ({ up }: { up?: boolean }) => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" style={{ transform: up ? 'rotate(180deg)' : 'none' }}>
    <polyline points="6 9 12 15 18 9"/>
  </svg>
)

const IconCheck = () => (
  <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="#e8531a" strokeWidth="2.5">
    <polyline points="20 6 9 17 4 12"/>
  </svg>
)

const IconMap = () => (
  <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
    <path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7z"/>
    <circle cx="12" cy="9" r="2.5"/>
  </svg>
)

const IconPhone = () => (
  <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
    <path d="M22 16.92v3a2 2 0 01-2.18 2 19.79 19.79 0 01-8.63-3.07A19.5 19.5 0 013.07 9.8 19.79 19.79 0 01.22 1.18 2 2 0 012.22 0h3a2 2 0 012 1.72c.127.96.361 1.903.7 2.81a2 2 0 01-.45 2.11L6.91 7.09a16 16 0 006 6l.56-.56a2 2 0 012.11-.45c.907.339 1.85.573 2.81.7A2 2 0 0122 14.92z"/>
  </svg>
)

const IconClock = () => (
  <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
    <circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/>
  </svg>
)

const IconGauge = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#e8531a" strokeWidth="2">
    <path d="M12 2a10 10 0 100 20A10 10 0 0012 2z"/>
    <path d="M12 6v2"/>
    <path d="M6.34 7.34l2.12 2.12"/>
    <path d="M4 13h2"/>
    <path d="M12 12l3-3"/>
    <circle cx="12" cy="13" r="1" fill="#e8531a"/>
  </svg>
)

const IconFuel = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#e8531a" strokeWidth="2">
    <path d="M3 22V6a2 2 0 012-2h8a2 2 0 012 2v16"/>
    <path d="M3 22h12"/>
    <path d="M15 8h2a2 2 0 012 2v3a1 1 0 001 1h0a1 1 0 001-1V9l-3-3"/>
    <line x1="7" y1="10" x2="11" y2="10"/>
  </svg>
)

const IconSettings = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#e8531a" strokeWidth="2">
    <circle cx="12" cy="12" r="3"/>
    <path d="M19.4 15a1.65 1.65 0 00.33 1.82l.06.06a2 2 0 010 2.83 2 2 0 01-2.83 0l-.06-.06a1.65 1.65 0 00-1.82-.33 1.65 1.65 0 00-1 1.51V21a2 2 0 01-4 0v-.09A1.65 1.65 0 009 19.4a1.65 1.65 0 00-1.82.33l-.06.06a2 2 0 01-2.83-2.83l.06-.06A1.65 1.65 0 004.68 15a1.65 1.65 0 00-1.51-1H3a2 2 0 010-4h.09A1.65 1.65 0 004.6 9a1.65 1.65 0 00-.33-1.82l-.06-.06a2 2 0 012.83-2.83l.06.06A1.65 1.65 0 009 4.68a1.65 1.65 0 001-1.51V3a2 2 0 014 0v.09a1.65 1.65 0 001 1.51 1.65 1.65 0 001.82-.33l.06-.06a2 2 0 012.83 2.83l-.06.06A1.65 1.65 0 0019.4 9a1.65 1.65 0 001.51 1H21a2 2 0 010 4h-.09a1.65 1.65 0 00-1.51 1z"/>
  </svg>
)

const IconUsers = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#e8531a" strokeWidth="2">
    <path d="M17 21v-2a4 4 0 00-4-4H5a4 4 0 00-4 4v2"/>
    <circle cx="9" cy="7" r="4"/>
    <path d="M23 21v-2a4 4 0 00-3-3.87"/>
    <path d="M16 3.13a4 4 0 010 7.75"/>
  </svg>
)

const IconWhatsApp = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
    <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/>
  </svg>
)

const IconArrow = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
    <line x1="5" y1="12" x2="19" y2="12"/><polyline points="12 5 19 12 12 19"/>
  </svg>
)

const CarDetail = () => {
  const { slug } = useParams();
  const navigate = useNavigate();
  const { addToCompare, clearCompare } = useCompare();
  const [car, setCar] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isSaved, setIsSaved] = useState(false);
  const [activeImageIndex, setActiveImageIndex] = useState(0);
  const [showEmiModal, setShowEmiModal] = useState(false);
  const [similarCars, setSimilarCars] = useState<any[]>([]);
  const [showrooms, setShowrooms] = useState<any[]>([]);
  const [offers, setOffers] = useState<any[]>([]);
  const [brandCars, setBrandCars] = useState<any[]>([]);
  const [expandedOnRoad, setExpandedOnRoad] = useState(false);
  const [isMobile, setIsMobile] = useState(window.innerWidth < 768);
  const [activeTab, setActiveTab] = useState('specs');

  useEffect(() => {
    const handleResize = () => setIsMobile(window.innerWidth < 768);
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  useEffect(() => {
    if (slug) {
      fetchCar();
    }
  }, [slug]);

  useEffect(() => {
    if (car) {
      fetchSimilarCars();
      fetchShowrooms();
      fetchOffers();
      fetchBrandCars();
    }
  }, [car]);

  const fetchBrandCars = async () => {
    if (!car) return;
    try {
      const { data, error } = await supabase
        .from('cars')
        .select('id,name,slug,brand,variant,ex_showroom_price,fuel_type,images')
        .eq('brand', car.brand)
        .neq('id', car.id)
        .limit(6);
      if (!error) setBrandCars(data || []);
    } catch (err) {
      console.error('Error fetching brand cars:', err);
    }
  };

  const fetchCar = async () => {
    try {
      setLoading(true);
      const { data, error } = await supabase
        .from('cars')
        .select('*')
        .eq('slug', slug)
        .single();

      if (error) throw error;
      
      setCar(data);
      console.log('Car details fetched:', data);
    } catch (err) {
      console.error('Error fetching car:', err);
      setError('Unable to load car details. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const fetchSimilarCars = async () => {
    if (!car) return;
    
    try {
      const { data, error } = await supabase
        .from('cars')
        .select('*')
        .eq('category', car.category)
        .neq('id', car.id)
        .limit(4);

      if (!error) {
        setSimilarCars(data || []);
      }
    } catch (err) {
      console.error('Error fetching similar cars:', err);
    }
  };

  const fetchShowrooms = async () => {
    try {
      const { data, error } = await supabase
        .from('showrooms')
        .select('*')
        .eq('brand', car?.brand)
        .limit(4);

      if (!error) {
        setShowrooms(data || []);
      }
    } catch (err) {
      console.error('Error fetching showrooms:', err);
    }
  };

  const fetchOffers = async () => {
    if (!car) return;
    
    try {
      const { data, error } = await supabase
        .from('offers')
        .select('*')
        .eq('car_id', car.id)
        .limit(3);

      if (!error) {
        setOffers(data || []);
      }
    } catch (err) {
      console.error('Error fetching offers:', err);
    }
  };

  // Calculate on-road price breakdown
  const calculateOnRoadPrice = () => {
    if (!car) return null;
    
    const exShowroom = car.ex_showroom_price;
    const registration = Math.round(exShowroom * 0.1); // 10% registration
    const insurance = Math.round(exShowroom * 0.02); // 2% insurance
    const roadTax = Math.round(exShowroom * 0.01); // 1% road tax
    
    return {
      exShowroom,
      registration,
      insurance,
      roadTax,
      total: exShowroom + registration + insurance + roadTax
    };
  };

  const onRoadBreakdown = calculateOnRoadPrice();

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long'
    });
  };

  if (loading) {
    return (
      <div style={{
        fontFamily: '-apple-system, BlinkMacSystemFont, "SF Pro Display", sans-serif',
        background: 'white',
        minHeight: '60vh',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
      }}>
        <style>{'@keyframes spin { to { transform: rotate(360deg) } }'}</style>
        <div style={{ textAlign: 'center' }}>
          <div style={{
            width: '36px',
            height: '36px',
            border: '3px solid #f0f0f0',
            borderTop: '3px solid #e8531a',
            borderRadius: '50%',
            animation: 'spin 1s linear infinite',
            margin: '0 auto'
          }}></div>
          <p style={{ fontSize: '13px', color: '#6e6e73', marginTop: '12px' }}>Loading...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div style={{
        fontFamily: '-apple-system, BlinkMacSystemFont, "SF Pro Display", sans-serif',
        background: 'white',
        minHeight: '100vh',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '24px'
      }}>
        <div style={{
          background: 'white',
          borderRadius: '16px',
          padding: '40px 24px',
          textAlign: 'center',
          border: '1px solid #e5e5e5',
          maxWidth: '400px',
          width: '100%'
        }}>
          <p style={{ color: '#ef4444', fontSize: '14px', marginBottom: '16px' }}>
            {error}
          </p>
          <button
            onClick={fetchCar}
            style={{
              background: '#e8531a',
              color: 'white',
              border: 'none',
              borderRadius: '10px',
              padding: '12px 24px',
              fontSize: '14px',
              fontWeight: '700',
              cursor: 'pointer',
              fontFamily: 'inherit',
              transition: 'all 0.2s'
            }}
            onMouseEnter={e => {
              e.currentTarget.style.background = '#c94415';
              e.currentTarget.style.transform = 'translateY(-1px)';
            }}
            onMouseLeave={e => {
              e.currentTarget.style.background = '#e8531a';
              e.currentTarget.style.transform = 'translateY(0)';
            }}
          >
            Retry
          </button>
        </div>
      </div>
    );
  }

  if (!car) {
    return (
      <div style={{
        fontFamily: '-apple-system, BlinkMacSystemFont, "SF Pro Display", sans-serif',
        background: 'white',
        minHeight: '100vh',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '24px'
      }}>
        <div style={{
          background: 'white',
          borderRadius: '16px',
          padding: '40px 24px',
          textAlign: 'center',
          border: '1px solid #e5e5e5',
          maxWidth: '400px',
          width: '100%'
        }}>
          <h2 style={{
            fontSize: '22px',
            fontWeight: '800',
            color: '#1d1d1f',
            margin: '0 0 8px'
          }}>
            Car Not Found
          </h2>
          <p style={{
            fontSize: '14px',
            color: '#6e6e73',
            margin: '0 0 24px'
          }}>
            The car you're looking for doesn't exist or has been removed.
          </p>
          <button
            onClick={() => navigate('/cars')}
            style={{
              background: '#e8531a',
              color: 'white',
              border: 'none',
              borderRadius: '10px',
              padding: '12px 24px',
              fontSize: '14px',
              fontWeight: '700',
              cursor: 'pointer',
              fontFamily: 'inherit',
              transition: 'all 0.2s'
            }}
            onMouseEnter={e => {
              e.currentTarget.style.background = '#c94415';
              e.currentTarget.style.transform = 'translateY(-1px)';
            }}
            onMouseLeave={e => {
              e.currentTarget.style.background = '#e8531a';
              e.currentTarget.style.transform = 'translateY(0)';
            }}
          >
            Browse Cars
          </button>
        </div>
      </div>
    );
  }

  // Calculate EMI (10% down payment, 5 year loan, 10% interest)
  const calculateEMI = () => {
    const loanAmount = car.ex_showroom_price * 0.9; // 10% down payment
    const interestRate = 10; // 10% annual interest
    const loanTerm = 5; // 5 years
    const monthlyInterestRate = interestRate / 12 / 100;
    const numberOfPayments = loanTerm * 12;
    
    const emi = (loanAmount * monthlyInterestRate * Math.pow(1 + monthlyInterestRate, numberOfPayments)) / 
                (Math.pow(1 + monthlyInterestRate, numberOfPayments) - 1);
    
    return Math.round(emi);
  };

  const emi = calculateEMI();

  // SEO Meta tags
  const seoTitle = `${car.brand} ${car.name} Price in Nepal`;
  const seoDescription = car.description || `${car.brand} ${car.name} price in Nepal starts at ${formatNPR(car.ex_showroom_price)}. Check full specs, EMI, colors, variants and find nearest showroom.`;
  const seoCanonical = `/cars/${car.slug || slug}`;
  const seoOgImage = car.images?.[0] || car.image_url;

  // Data-grounded overview text (no invented specs)
  const isEV = car.is_electric || (car.fuel_type || '').toLowerCase() === 'electric';
  const powertrain = isEV
    ? (car.battery_range_km ? `battery-electric powertrain with a range of up to ${car.battery_range_km} km per charge` : 'battery-electric powertrain')
    : `${car.engine_cc && car.engine_cc > 0 ? `${car.engine_cc} cc ` : ''}${car.fuel_type?.toLowerCase() || ''} engine`;
  const brandSlug = (car.brand || '').toLowerCase().replace(/[^a-z0-9]+/g, '-');
  const categorySlug = (car.category || '').toLowerCase();
  const onRoadTotal = car.on_road_price || (onRoadBreakdown ? onRoadBreakdown.total : null);

  const overviewP1 = `The ${car.name}${car.variant && car.variant !== car.name ? ` ${car.variant}` : ''} is a ${car.seating ? `${car.seating}-seater ` : ''}${categorySlug || 'car'} from ${car.brand}, listed in Nepal at ${formatNPR(car.ex_showroom_price)} ex-showroom${car.price_on_request ? ' (price on request — confirm with the dealer)' : ''}. ${onRoadTotal ? `The estimated on-road price, including registration, insurance and road tax, is around ${formatNPR(onRoadTotal)}.` : ''} Prices in Nepal are set by the authorised distributor and can change — see our editorial policy for how we track them.`;

  const overviewP2 = `It comes with a ${powertrain}${car.transmission ? ` paired with a ${car.transmission.toLowerCase()} gearbox` : ''}${car.mileage_kmpl ? `, a claimed mileage of ${car.mileage_kmpl} kmpl` : ''}. With a 10% down payment and a 5-year loan at 10% annual interest, the ${car.name} works out to a monthly EMI of about ${formatNPR(emi)}. You can compare it with other ${car.brand} models in Nepal or explore more ${categorySlug || 'car'}s by budget before you decide.`;

  // FAQ from real data
  const faqs = [
    {
      q: `What is the price of ${car.brand} ${car.name} in Nepal?`,
      a: `The ${car.brand} ${car.name} costs ${formatNPR(car.ex_showroom_price)} ex-showroom in Nepal${onRoadTotal ? `, with an estimated on-road price of around ${formatNPR(onRoadTotal)} including registration, insurance and road tax` : ''}. Prices are updated from distributor price lists.`
    },
    {
      q: `What is the EMI for ${car.name}?`,
      a: `With a 10% down payment and a 5-year loan at 10% annual interest, the estimated monthly EMI is about ${formatNPR(emi)}. Adjust down payment, tenure and interest rate in the EMI calculator on this page.`
    },
    {
      q: `Is the ${car.name} electric or petrol?`,
      a: isEV
        ? `Yes, the ${car.name} is a battery-electric vehicle${car.battery_range_km ? ` with a range of up to ${car.battery_range_km} km per charge` : ''}.`
        : `The ${car.name} runs on ${car.fuel_type?.toLowerCase() || 'fuel'}${car.engine_cc && car.engine_cc > 0 ? ` with a ${car.engine_cc} cc engine` : ''}.`
    },
    {
      q: `Where can I buy the ${car.name} in Nepal?`,
      a: `${showrooms.length > 0 ? `There ${showrooms.length === 1 ? 'is' : 'are'} ${showrooms.length} authorised ${car.brand} showroom${showrooms.length === 1 ? '' : 's'} listed on this page` : `Contact an authorised ${car.brand} dealer`} — see the showroom section above for addresses, phone numbers, opening hours and directions.`
    },
  ];

  const faqJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: faqs.map(f => ({
      '@type': 'Question',
      name: f.q,
      acceptedAnswer: { '@type': 'Answer', text: f.a },
    })),
  };

  const productJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Car',
    name: `${car.brand} ${car.name} ${car.variant || ''}`.trim(),
    brand: { '@type': 'Brand', name: car.brand },
    model: car.model || car.name,
    vehicleConfiguration: car.variant || undefined,
    fuelType: car.fuel_type || undefined,
    seatingCapacity: car.seating || undefined,
    ...(car.price_on_request ? {} : {
      offers: {
        '@type': 'Offer',
        priceCurrency: 'NPR',
        price: car.ex_showroom_price,
        availability: car.is_discontinued ? 'https://schema.org/Discontinued' : 'https://schema.org/InStock',
        url: `https://www.carkinne.com/cars/${car.slug || slug}`,
      },
    }),
  };

  return (
    <div style={{
      fontFamily: '-apple-system, BlinkMacSystemFont, "SF Pro Display", sans-serif',
      background: 'white',
      minHeight: '100vh'
    }}>
      <SEO
        title={seoTitle}
        description={seoDescription}
        canonicalPath={seoCanonical}
        ogImage={seoOgImage}
      />
      <script type="application/ld+json">{JSON.stringify(productJsonLd)}</script>
      <script type="application/ld+json">{JSON.stringify(faqJsonLd)}</script>

      {/* BREADCRUMB */}
      <div style={{
        padding: isMobile ? '12px 16px 0' : '16px 24px 0',
        maxWidth: '1000px',
        margin: '0 auto'
      }}>
        <div style={{ fontSize: '12px' }}>
          <a 
            href="/" 
            style={{ 
              color: '#6e6e73', 
              textDecoration: 'none',
              transition: 'color 0.2s'
            }}
            onMouseEnter={e => e.currentTarget.style.color = '#e8531a'}
            onMouseLeave={e => e.currentTarget.style.color = '#6e6e73'}
          >
            Home
          </a>
          <span style={{ color: '#d2d2d7', margin: '0 6px' }}>/</span>
          <a 
            href="/cars" 
            style={{ 
              color: '#6e6e73', 
              textDecoration: 'none',
              transition: 'color 0.2s'
            }}
            onMouseEnter={e => e.currentTarget.style.color = '#e8531a'}
            onMouseLeave={e => e.currentTarget.style.color = '#6e6e73'}
          >
            Cars
          </a>
          <span style={{ color: '#d2d2d7', margin: '0 6px' }}>/</span>
          <a 
            href={`/cars?brand=${car.brand}`} 
            style={{ 
              color: '#6e6e73', 
              textDecoration: 'none',
              transition: 'color 0.2s'
            }}
            onMouseEnter={e => e.currentTarget.style.color = '#e8531a'}
            onMouseLeave={e => e.currentTarget.style.color = '#6e6e73'}
          >
            {car.brand}
          </a>
          <span style={{ color: '#d2d2d7', margin: '0 6px' }}>/</span>
          <span style={{ color: '#1d1d1f', fontWeight: '600' }}>
            {car.name}
          </span>
        </div>
        <div style={{
          fontSize: '11px',
          color: '#6e6e73',
          marginTop: '6px'
        }}>
          Price updated: {formatDate(car.updated_at || new Date().toISOString())}
          {' '}&middot;{' '}
          <a href="/editorial-policy" style={{ color: '#e8531a', textDecoration: 'none' }}>
            verified against distributor price lists
          </a>
        </div>
      </div>

      {/* MAIN CONTENT WRAPPER */}
      <div style={{
        maxWidth: '1000px',
        margin: '0 auto',
        padding: isMobile ? '16px' : '24px'
      }}>
        {/* TOP SECTION - Image + Price Card */}
        <div style={{
          display: 'grid',
          gridTemplateColumns: isMobile ? '1fr' : '1fr 380px',
          gap: '24px'
        }}>
          {/* IMAGE GALLERY */}
          <div>
            {/* Main image */}
            <div style={{
              borderRadius: '16px',
              overflow: 'hidden',
              border: '1px solid #e5e5e5',
              background: '#f5f5f7',
              position: 'relative',
              marginBottom: '10px'
            }}>
              <img 
                src={(car.images || [])[activeImageIndex] || 'https://placehold.co/800x600/cccccc/ffffff?text=Car+Image'} 
                alt={`${car.brand} ${car.name}`} 
                style={{
                  width: '100%',
                  height: isMobile ? '260px' : '380px',
                  objectFit: 'contain'
                }}
              />
              
              {/* Top-right buttons */}
              <div style={{
                position: 'absolute',
                top: '12px',
                right: '12px',
                display: 'flex',
                gap: '8px'
              }}>
                <button
                  onClick={() => setIsSaved(!isSaved)}
                  style={{
                    background: 'white',
                    border: '1px solid #e5e5e5',
                    borderRadius: '8px',
                    padding: '8px',
                    cursor: 'pointer',
                    transition: 'border-color 0.2s'
                  }}
                  onMouseEnter={e => e.currentTarget.style.borderColor = '#e8531a'}
                  onMouseLeave={e => e.currentTarget.style.borderColor = '#e5e5e5'}
                >
                  <IconHeart filled={isSaved} />
                </button>
                <button
                  style={{
                    background: 'white',
                    border: '1px solid #e5e5e5',
                    borderRadius: '8px',
                    padding: '8px',
                    cursor: 'pointer',
                    transition: 'border-color 0.2s'
                  }}
                  onMouseEnter={e => e.currentTarget.style.borderColor = '#e8531a'}
                  onMouseLeave={e => e.currentTarget.style.borderColor = '#e5e5e5'}
                >
                  <IconShare />
                </button>
              </div>
            </div>
            
            {/* Thumbnail strip */}
            <div style={{
              display: 'flex',
              gap: '8px',
              overflowX: 'auto',
              paddingBottom: '4px'
            }}>
              {(car.images || []).map((image: string, index: number) => (
                <button
                  key={index}
                  onClick={() => setActiveImageIndex(index)}
                  style={{
                    width: isMobile ? '64px' : '80px',
                    height: isMobile ? '48px' : '60px',
                    borderRadius: '8px',
                    overflow: 'hidden',
                    border: '2px solid',
                    borderColor: activeImageIndex === index ? '#e8531a' : '#e5e5e5',
                    cursor: 'pointer',
                    flexShrink: 0
                  }}
                >
                  <img 
                    src={image} 
                    alt={`${car.brand} ${car.name} ${index + 1}`} 
                    style={{
                      width: '100%',
                      height: '100%',
                      objectFit: 'cover'
                    }}
                  />
                </button>
              ))}
            </div>
          </div>

          {/* PRICE CARD */}
          <div style={{
            border: '1px solid #e5e5e5',
            borderRadius: '16px',
            padding: isMobile ? '20px' : '24px',
            background: 'white',
            position: isMobile ? 'static' : 'sticky',
            top: '88px'
          }}>
            <h1 style={{
              fontSize: isMobile ? '18px' : '22px',
              fontWeight: '800',
              color: '#1d1d1f',
              letterSpacing: '-0.5px',
              margin: '0 0 4px'
            }}>
              {car.name} {car.variant}
            </h1>
            <p style={{
              fontSize: '13px',
              color: '#6e6e73',
              margin: '0 0 16px'
            }}>
              {car.brand} • {car.year}
            </p>
            
            {/* Ex-showroom price */}
            <div style={{
              fontSize: '11px',
              fontWeight: '700',
              color: '#6e6e73',
              textTransform: 'uppercase',
              letterSpacing: '1px',
              marginBottom: '4px'
            }}>
              Ex-showroom Price
            </div>
            <p style={{
              fontSize: isMobile ? '28px' : '34px',
              fontWeight: '800',
              color: '#e8531a',
              letterSpacing: '-1px',
              margin: '0 0 16px'
            }}>
              {formatNPR(car.ex_showroom_price)}
            </p>
            
            {/* Estimated On-Road Price */}
            <div
              onClick={() => setExpandedOnRoad(!expandedOnRoad)}
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                border: '1px solid #e5e5e5',
                borderRadius: '10px',
                padding: '12px 14px',
                cursor: 'pointer',
                background: 'white',
                fontFamily: 'inherit',
                width: '100%'
              }}
            >
              <span style={{
                fontSize: '13px',
                fontWeight: '600',
                color: '#1d1d1f'
              }}>
                Estimated On-Road Price
              </span>
              <IconChevron up={expandedOnRoad} />
            </div>
            
            {expandedOnRoad && onRoadBreakdown && (
              <div style={{
                padding: '12px 14px',
                borderTop: '1px solid #f0f0f0',
                background: '#fafafa',
                borderRadius: '0 0 10px 10px'
              }}>
                <div style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  fontSize: '13px',
                  padding: '4px 0',
                  borderBottom: '1px solid #f5f5f5'
                }}>
                  <span>Ex-showroom</span>
                  <span>{formatNPR(onRoadBreakdown.exShowroom)}</span>
                </div>
                <div style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  fontSize: '13px',
                  padding: '4px 0',
                  borderBottom: '1px solid #f5f5f5'
                }}>
                  <span>Registration</span>
                  <span>~{formatNPR(onRoadBreakdown.registration)}</span>
                </div>
                <div style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  fontSize: '13px',
                  padding: '4px 0',
                  borderBottom: '1px solid #f5f5f5'
                }}>
                  <span>Insurance (1yr)</span>
                  <span>~{formatNPR(onRoadBreakdown.insurance)}</span>
                </div>
                <div style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  fontSize: '13px',
                  padding: '4px 0',
                  borderBottom: '1px solid #f5f5f5'
                }}>
                  <span>Road tax</span>
                  <span>~{formatNPR(onRoadBreakdown.roadTax)}</span>
                </div>
                <div style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  fontSize: '13px',
                  fontWeight: '700',
                  color: '#e8531a',
                  borderTop: '1px solid #e5e5e5',
                  paddingTop: '8px',
                  marginTop: '4px'
                }}>
                  <span>Total On-Road</span>
                  <span>{formatNPR(onRoadBreakdown.total)}</span>
                </div>
                <p style={{
                  fontSize: '11px',
                  color: '#6e6e73',
                  marginTop: '8px'
                }}>
                  Note: On-road price is estimated and may vary
                </p>
              </div>
            )}
            
            {/* Action Buttons */}
            <div style={{
              marginTop: '16px',
              display: 'flex',
              flexDirection: 'column' as const,
              gap: '10px'
            }}>
              <button 
                onClick={() => setShowEmiModal(true)}
                style={{
                  background: '#e8531a',
                  color: 'white',
                  border: 'none',
                  borderRadius: '10px',
                  padding: '13px',
                  fontSize: '14px',
                  fontWeight: '700',
                  width: '100%',
                  cursor: 'pointer',
                  fontFamily: 'inherit',
                  transition: 'all 0.2s'
                }}
                onMouseEnter={e => {
                  e.currentTarget.style.background = '#c94415';
                  e.currentTarget.style.transform = 'translateY(-1px)';
                }}
                onMouseLeave={e => {
                  e.currentTarget.style.background = '#e8531a';
                  e.currentTarget.style.transform = 'translateY(0)';
                }}
              >
                Calculate EMI
              </button>
              <button 
                onClick={() => window.open(`https://wa.me/97798XXXXXXXX?text=I'm interested in ${car.name} ${car.variant}`, '_blank')}
                style={{
                  background: 'white',
                  color: '#1d1d1f',
                  border: '1.5px solid #e5e5e5',
                  borderRadius: '10px',
                  padding: '12px',
                  fontSize: '14px',
                  fontWeight: '600',
                  width: '100%',
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: '8px',
                  fontFamily: 'inherit',
                  transition: 'all 0.2s'
                }}
                onMouseEnter={e => {
                  e.currentTarget.style.borderColor = '#e8531a';
                }}
                onMouseLeave={e => {
                  e.currentTarget.style.borderColor = '#e5e5e5';
                }}
              >
                <IconWhatsApp />
                Enquire on WhatsApp
              </button>
              <button 
                onClick={() => document.getElementById('showrooms-section')?.scrollIntoView({ behavior: 'smooth' })}
                style={{
                  background: '#f5f5f7',
                  color: '#1d1d1f',
                  border: '1px solid #e5e5e5',
                  borderRadius: '10px',
                  padding: '12px',
                  fontSize: '13px',
                  fontWeight: '600',
                  width: '100%',
                  cursor: 'pointer',
                  fontFamily: 'inherit',
                  transition: 'all 0.2s'
                }}
                onMouseEnter={e => {
                  e.currentTarget.style.background = '#e8531a';
                  e.currentTarget.style.color = 'white';
                }}
                onMouseLeave={e => {
                  e.currentTarget.style.background = '#f5f5f7';
                  e.currentTarget.style.color = '#1d1d1f';
                }}
              >
                Find Showroom
              </button>
            </div>
          </div>
        </div>

        {/* KEY SPECS STRIP */}
        <div style={{
          margin: '24px 0',
          display: 'grid',
          gridTemplateColumns: isMobile ? 'repeat(3, 1fr)' : 'repeat(5, 1fr)',
          gap: isMobile ? '8px' : '12px'
        }}>
          <div
            style={{
              background: 'white',
              border: '1px solid #e5e5e5',
              borderRadius: '12px',
              padding: isMobile ? '12px 8px' : '16px 12px',
              textAlign: 'center',
              transition: 'all 0.2s'
            }}
            onMouseEnter={e => e.currentTarget.style.borderColor = '#e8531a'}
            onMouseLeave={e => e.currentTarget.style.borderColor = '#e5e5e5'}
          >
            <div style={{ display: 'flex', justifyContent: 'center', marginBottom: '8px' }}>
              <IconGauge />
            </div>
            <div style={{
              fontSize: isMobile ? '12px' : '13px',
              fontWeight: '700',
              color: '#1d1d1f'
            }}>
              {isEV
                ? (car.battery_range_km ? `${car.battery_range_km} km` : 'Electric')
                : (car.engine_cc && car.engine_cc > 0 ? `${car.engine_cc} cc` : 'N/A')}
            </div>
            <div style={{
              fontSize: isMobile ? '10px' : '11px',
              color: '#6e6e73',
              marginTop: '2px'
            }}>
              {isEV ? 'Range' : 'Engine'}
            </div>
          </div>
          <div
            style={{
              background: 'white',
              border: '1px solid #e5e5e5',
              borderRadius: '12px',
              padding: isMobile ? '12px 8px' : '16px 12px',
              textAlign: 'center',
              transition: 'all 0.2s'
            }}
            onMouseEnter={e => e.currentTarget.style.borderColor = '#e8531a'}
            onMouseLeave={e => e.currentTarget.style.borderColor = '#e5e5e5'}
          >
            <div style={{ display: 'flex', justifyContent: 'center', marginBottom: '8px' }}>
              <IconFuel />
            </div>
            <div style={{
              fontSize: isMobile ? '12px' : '13px',
              fontWeight: '700',
              color: '#1d1d1f'
            }}>
              {car.mileage_kmpl ? `${car.mileage_kmpl} kmpl` : 'N/A'}
            </div>
            <div style={{
              fontSize: isMobile ? '10px' : '11px',
              color: '#6e6e73',
              marginTop: '2px'
            }}>
              Mileage
            </div>
          </div>
          <div
            style={{
              background: 'white',
              border: '1px solid #e5e5e5',
              borderRadius: '12px',
              padding: isMobile ? '12px 8px' : '16px 12px',
              textAlign: 'center',
              transition: 'all 0.2s'
            }}
            onMouseEnter={e => e.currentTarget.style.borderColor = '#e8531a'}
            onMouseLeave={e => e.currentTarget.style.borderColor = '#e5e5e5'}
          >
            <div style={{ display: 'flex', justifyContent: 'center', marginBottom: '8px' }}>
              <IconFuel />
            </div>
            <div style={{
              fontSize: isMobile ? '12px' : '13px',
              fontWeight: '700',
              color: '#1d1d1f'
            }}>
              {car.fuel_type}
            </div>
            <div style={{
              fontSize: isMobile ? '10px' : '11px',
              color: '#6e6e73',
              marginTop: '2px'
            }}>
              Fuel
            </div>
          </div>
          <div
            style={{
              background: 'white',
              border: '1px solid #e5e5e5',
              borderRadius: '12px',
              padding: isMobile ? '12px 8px' : '16px 12px',
              textAlign: 'center',
              transition: 'all 0.2s'
            }}
            onMouseEnter={e => e.currentTarget.style.borderColor = '#e8531a'}
            onMouseLeave={e => e.currentTarget.style.borderColor = '#e5e5e5'}
          >
            <div style={{ display: 'flex', justifyContent: 'center', marginBottom: '8px' }}>
              <IconSettings />
            </div>
            <div style={{
              fontSize: isMobile ? '12px' : '13px',
              fontWeight: '700',
              color: '#1d1d1f'
            }}>
              {car.transmission}
            </div>
            <div style={{
              fontSize: isMobile ? '10px' : '11px',
              color: '#6e6e73',
              marginTop: '2px'
            }}>
              Transmission
            </div>
          </div>
          <div
            style={{
              background: 'white',
              border: '1px solid #e5e5e5',
              borderRadius: '12px',
              padding: isMobile ? '12px 8px' : '16px 12px',
              textAlign: 'center',
              transition: 'all 0.2s'
            }}
            onMouseEnter={e => e.currentTarget.style.borderColor = '#e8531a'}
            onMouseLeave={e => e.currentTarget.style.borderColor = '#e5e5e5'}
          >
            <div style={{ display: 'flex', justifyContent: 'center', marginBottom: '8px' }}>
              <IconUsers />
            </div>
            <div style={{
              fontSize: isMobile ? '12px' : '13px',
              fontWeight: '700',
              color: '#1d1d1f'
            }}>
              {car.seating} Seats
            </div>
            <div style={{
              fontSize: isMobile ? '10px' : '11px',
              color: '#6e6e73',
              marginTop: '2px'
            }}>
              Seating
            </div>
          </div>
        </div>

        {/* OVERVIEW / DESCRIPTION */}
        <div style={{
          background: 'white',
          border: '1px solid #e5e5e5',
          borderRadius: '16px',
          padding: '24px',
          marginTop: '24px',
          lineHeight: 1.7,
        }}>
          <div style={{
            fontSize: isMobile ? '18px' : '22px',
            fontWeight: '800',
            color: '#1d1d1f',
            letterSpacing: '-0.5px',
            margin: '0 0 12px',
          }}>
            {car.brand} {car.name} Overview
          </div>
          <p style={{ fontSize: '14px', color: '#1d1d1f', margin: '0 0 12px' }}>
            {car.description || overviewP1}
          </p>
          <p style={{ fontSize: '14px', color: '#1d1d1f', margin: '0 0 16px' }}>
            {overviewP2}
          </p>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
            <a href={`/brand/${brandSlug}`} style={{ fontSize: '12px', fontWeight: '600', color: '#e8531a', textDecoration: 'none', border: '1px solid #fde8da', borderRadius: '100px', padding: '6px 14px' }}>
              All {car.brand} cars in Nepal →
            </a>
            {categorySlug && (
              <a href={`/body/${categorySlug}`} style={{ fontSize: '12px', fontWeight: '600', color: '#e8531a', textDecoration: 'none', border: '1px solid #fde8da', borderRadius: '100px', padding: '6px 14px' }}>
                More {categorySlug}s in Nepal →
              </a>
            )}
            <a href="/cars" style={{ fontSize: '12px', fontWeight: '600', color: '#6e6e73', textDecoration: 'none', border: '1px solid #e5e5e5', borderRadius: '100px', padding: '6px 14px' }}>
              Compare all car prices →
            </a>
          </div>
        </div>

        {/* FAQ */}
        <div style={{ marginTop: '24px' }}>
          <div style={{
            fontSize: isMobile ? '18px' : '22px',
            fontWeight: '800',
            color: '#1d1d1f',
            letterSpacing: '-0.5px',
            margin: '0 0 16px',
          }}>
            {car.brand} {car.name} — Frequently Asked Questions
          </div>
          {faqs.map((f, i) => (
            <div key={i} style={{
              background: 'white',
              border: '1px solid #e5e5e5',
              borderRadius: '12px',
              padding: '16px 20px',
              marginBottom: '10px',
            }}>
              <h3 style={{ fontSize: '14px', fontWeight: '700', color: '#1d1d1f', margin: '0 0 6px' }}>{f.q}</h3>
              <p style={{ fontSize: '13px', color: '#6e6e73', margin: 0, lineHeight: 1.6 }}>{f.a}</p>
            </div>
          ))}
        </div>

        {/* TABS SECTION */}
        <div style={{ marginTop: '24px' }}>
          {/* Tab bar */}
          <div style={{
            display: 'flex',
            borderBottom: '2px solid #f0f0f0',
            gap: '0',
            overflowX: 'auto',
            marginBottom: '24px'
          }}>
            {[
              { id: 'specs', label: 'Specifications' },
              ...(car.features && car.features.length ? [{ id: 'features', label: 'Features' }] : []),
              ...(car.colors && car.colors.length ? [{ id: 'colors', label: 'Colors' }] : []),
              ...(brandCars.length ? [{ id: 'variants', label: `More from ${car.brand}` }] : []),
              { id: 'emi', label: 'EMI Calculator' }
            ].map(tab => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                style={{
                  padding: isMobile ? '10px 14px' : '12px 20px',
                  fontSize: isMobile ? '13px' : '14px',
                  fontWeight: '600',
                  border: 'none',
                  background: 'transparent',
                  cursor: 'pointer',
                  fontFamily: 'inherit',
                  whiteSpace: 'nowrap',
                  color: activeTab === tab.id ? '#e8531a' : '#6e6e73',
                  borderBottom: '2px solid',
                  borderColor: activeTab === tab.id ? '#e8531a' : 'transparent',
                  marginBottom: activeTab === tab.id ? '-2px' : '0'
                }}
              >
                {tab.label}
              </button>
            ))}
          </div>

          {/* Tab: Specifications — real DB data only */}
          {activeTab === 'specs' && (
            <div style={{
              background: 'white',
              border: '1px solid #e5e5e5',
              borderRadius: '16px',
              overflow: 'hidden'
            }}>
              <div style={{
                padding: '16px 20px',
                borderBottom: '1px solid #f0f0f0'
              }}>
                <h3 style={{
                  fontSize: '16px',
                  fontWeight: '800',
                  margin: '0'
                }}>
                  {car.name} Specifications
                </h3>
              </div>
              <div style={{ padding: '20px' }}>
                {[
                  ['Variant', car.variant || car.name],
                  ['Model Year', car.year],
                  ['Body Type', car.category],
                  ['Fuel Type', car.fuel_type],
                  isEV ? ['Range', car.battery_range_km ? `${car.battery_range_km} km` : 'Electric motor'] : ['Engine', car.engine_cc ? `${car.engine_cc} cc` : null],
                  ['Transmission', car.transmission],
                  ['Seating', car.seating ? `${car.seating} seats` : null],
                  ['Mileage', car.mileage_kmpl ? `${car.mileage_kmpl} kmpl` : null],
                  ['Ex-showroom Price', car.price_on_request ? 'Price on request' : formatNPR(car.ex_showroom_price)],
                  ['Estimated On-Road Price', onRoadTotal ? formatNPR(onRoadTotal) : null],
                  ['Status', car.is_discontinued ? 'Discontinued' : 'On sale'],
                ]
                  .filter(([, v]) => v !== null && v !== undefined && v !== '' && !(Array.isArray(v) === false && typeof v === 'object'))
                  .map(([label, value], i) => (
                    <div key={i} style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      padding: '10px 0',
                      borderBottom: '1px solid #f5f5f5',
                      fontSize: '13px'
                    }}>
                      <span style={{ color: '#6e6e73' }}>{label}</span>
                      <span style={{ color: '#1d1d1f', fontWeight: '600', textAlign: 'right' }}>{String(value)}</span>
                    </div>
                  ))}
                <p style={{ fontSize: '11px', color: '#6e6e73', marginTop: '12px', lineHeight: 1.6 }}>
                  Specifications are compiled from distributor announcements and published price lists. Confirm exact
                  specifications with an authorised {car.brand} dealer before purchase.
                </p>
              </div>
            </div>
          )}

          {/* Tab: Features */}
          {activeTab === 'features' && (
            <div style={{
              background: 'white',
              border: '1px solid #e5e5e5',
              borderRadius: '16px',
              overflow: 'hidden'
            }}>
              <div style={{
                padding: '16px 20px',
                borderBottom: '1px solid #f0f0f0'
              }}>
                <h3 style={{
                  fontSize: '16px',
                  fontWeight: '800',
                  margin: '0'
                }}>
                  Key Features
                </h3>
              </div>
              <div style={{
                padding: '20px',
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fill, minmax(140px, 1fr))',
                gap: '10px'
              }}>
                {(car.features || []).map((feature: string, index: number) => (
                  <div 
                    key={index}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: '8px',
                      fontSize: '13px',
                      color: '#1d1d1f'
                    }}
                  >
                    <IconCheck />
                    <span>{feature}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Tab: Colors */}
          {activeTab === 'colors' && (
            <div style={{
              background: 'white',
              border: '1px solid #e5e5e5',
              borderRadius: '16px',
              overflow: 'hidden'
            }}>
              <div style={{
                padding: '16px 20px',
                borderBottom: '1px solid #f0f0f0'
              }}>
                <h3 style={{
                  fontSize: '16px',
                  fontWeight: '800',
                  margin: '0'
                }}>
                  Available Colors
                </h3>
              </div>
              <div style={{
                padding: '20px',
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fill, minmax(100px, 1fr))',
                gap: '12px'
              }}>
                {(car.colors || []).map((color: string, index: number) => (
                  <div 
                    key={index}
                    onClick={() => setActiveImageIndex(index % ((car.images || [1]).length))}
                    style={{
                      border: '1px solid #e5e5e5',
                      borderRadius: '12px',
                      padding: '16px 12px',
                      textAlign: 'center',
                      cursor: 'pointer',
                      transition: 'all 0.2s'
                    }}
                    onMouseEnter={e => e.currentTarget.style.borderColor = '#e8531a'}
                    onMouseLeave={e => e.currentTarget.style.borderColor = '#e5e5e5'}
                  >
                    <div 
                      style={{
                        width: '40px',
                        height: '40px',
                        borderRadius: '50%',
                        margin: '0 auto 8px',
                        border: '1px solid #e5e5e5',
                        background: getColorCode(color)
                      }}
                    ></div>
                    <div style={{
                      fontSize: '12px',
                      fontWeight: '600',
                      color: '#1d1d1f'
                    }}>
                      {color}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Tab: More from brand — real DB rows only */}
          {activeTab === 'variants' && (
            <div style={{
              background: 'white',
              border: '1px solid #e5e5e5',
              borderRadius: '16px',
              overflow: 'hidden'
            }}>
              <div style={{
                padding: '16px 20px',
                borderBottom: '1px solid #f0f0f0'
              }}>
                <h3 style={{
                  fontSize: '16px',
                  fontWeight: '800',
                  margin: '0'
                }}>
                  More {car.brand} Cars in Nepal
                </h3>
              </div>
              <div style={{ padding: '20px', display: 'flex', flexDirection: 'column', gap: '10px' }}>
                {brandCars.map(bc => (
                  <div
                    key={bc.id}
                    onClick={() => navigate(`/cars/${bc.slug}`)}
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      gap: '12px',
                      border: '1px solid #e5e5e5',
                      borderRadius: '12px',
                      padding: '12px 16px',
                      cursor: 'pointer',
                      transition: 'border-color 0.2s',
                      fontSize: '13px'
                    }}
                    onMouseEnter={e => (e.currentTarget.style.borderColor = '#e8531a')}
                    onMouseLeave={e => (e.currentTarget.style.borderColor = '#e5e5e5')}
                  >
                    <span style={{ fontWeight: '600', color: '#1d1d1f' }}>
                      {bc.name}{bc.variant && bc.variant !== bc.name ? ` ${bc.variant}` : ''}
                      <span style={{ display: 'block', fontSize: '11px', color: '#6e6e73', fontWeight: '400', marginTop: '2px' }}>
                        {bc.fuel_type}
                      </span>
                    </span>
                    <span style={{ fontWeight: '700', color: '#e8531a', whiteSpace: 'nowrap' }}>
                      {bc.ex_showroom_price ? formatNPR(bc.ex_showroom_price) : 'Price on request'}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Tab: EMI Calculator */}
          {activeTab === 'emi' && (
            <div style={{
              background: 'white',
              border: '1px solid #e5e5e5',
              borderRadius: '16px',
              padding: '20px'
            }}>
              {isMobile ? (
                <div style={{
                  display: 'grid',
                  gridTemplateColumns: '1fr',
                  gap: '24px'
                }}>
                  <InlineEmiCalculator price={car.ex_showroom_price} carName={car.name} />
                </div>
              ) : (
                <InlineEmiCalculator price={car.ex_showroom_price} carName={car.name} />
              )}
            </div>
          )}
        </div>

        {/* CURRENT OFFERS SECTION */}
        {offers.length > 0 && (
          <div style={{ marginTop: '32px' }}>
            <div style={{
              display: 'flex',
              alignItems: 'center',
              gap: '12px',
              marginBottom: '16px'
            }}>
              <div style={{
                display: 'inline-block',
                background: '#fff8f5',
                border: '1px solid #e8531a',
                borderRadius: '6px',
                padding: '4px 12px',
                fontSize: '12px',
                fontWeight: '700',
                color: '#e8531a',
                textTransform: 'uppercase',
                letterSpacing: '1px'
              }}>
                OFFERS
              </div>
              <h2 style={{
                fontSize: isMobile ? '18px' : '22px',
                fontWeight: '800',
                color: '#1d1d1f',
                margin: 0,
                letterSpacing: '-0.5px'
              }}>
                Current Offers
              </h2>
            </div>
            <div style={{
              display: 'grid',
              gridTemplateColumns: `repeat(auto-fill, minmax(${isMobile ? '100%' : '280px'}, 1fr))`,
              gap: '16px'
            }}>
              {offers.map(offer => (
                <div
                  key={offer.id}
                  style={{
                    background: 'white',
                    border: '1px solid #e5e5e5',
                    borderRadius: '14px',
                    overflow: 'hidden',
                    transition: 'all 0.2s'
                  }}
                  onMouseEnter={e => {
                    e.currentTarget.style.borderColor = '#e8531a';
                    e.currentTarget.style.transform = 'translateY(-2px)';
                  }}
                  onMouseLeave={e => {
                    e.currentTarget.style.borderColor = '#e5e5e5';
                    e.currentTarget.style.transform = 'translateY(0)';
                  }}
                >
                  <img 
                    src={offer.image_url || 'https://placehold.co/600x400/f59e0b/ffffff?text=Special+Offer'} 
                    alt={offer.title} 
                    style={{
                      width: '100%',
                      height: '120px',
                      objectFit: 'cover'
                    }}
                  />
                  <div style={{ padding: '14px' }}>
                    <h3 style={{
                      fontSize: '14px',
                      fontWeight: '800',
                      color: '#1d1d1f',
                      margin: '0 0 4px'
                    }}>
                      {offer.title}
                    </h3>
                    <p style={{
                      fontSize: '12px',
                      color: '#6e6e73',
                      margin: '0 0 10px'
                    }}>
                      {offer.description}
                    </p>
                    <button
                      style={{
                        background: '#e8531a',
                        color: 'white',
                        border: 'none',
                        borderRadius: '8px',
                        padding: '8px 16px',
                        fontSize: '12px',
                        fontWeight: '700',
                        cursor: 'pointer',
                        width: '100%',
                        fontFamily: 'inherit'
                      }}
                      onMouseEnter={e => e.currentTarget.style.background = '#c94415'}
                      onMouseLeave={e => e.currentTarget.style.background = '#e8531a'}
                    >
                      View Details
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* SHOWROOMS SECTION */}
        <div id="showrooms-section" style={{ marginTop: '32px' }}>
          <div style={{ marginBottom: '16px' }}>
            <div style={{
              display: 'inline-flex',
              alignItems: 'center',
              background: '#fff8f5',
              border: '1px solid #e8531a',
              borderRadius: '6px',
              padding: '3px 10px',
              fontSize: '11px',
              fontWeight: '700',
              color: '#e8531a',
              textTransform: 'uppercase',
              letterSpacing: '1px',
              marginBottom: '8px',
            }}>
              Showrooms
            </div>
            <h2 style={{
              fontSize: isMobile ? '18px' : '22px',
              fontWeight: '800',
              color: '#1d1d1f',
              letterSpacing: '-0.5px',
              margin: 0,
            }}>
              Where to Buy {car.name}
            </h2>
          </div>
          <div style={{
            display: isMobile ? 'flex' : 'grid',
            flexDirection: 'column',
            gridTemplateColumns: '1fr 320px',
            gap: '16px'
          }}>
            <div style={{
              background: 'white',
              border: '1px solid #e5e5e5',
              borderRadius: '16px',
              overflow: 'hidden'
            }}>
              <div style={{
                padding: '14px 16px',
                borderBottom: '1px solid #f0f0f0'
              }}>
                <div style={{
                  fontSize: '14px',
                  fontWeight: '700',
                  color: '#1d1d1f'
                }}>
                  Map
                </div>
              </div>
              <ShowroomsMap showrooms={showrooms} />
            </div>
            <div style={{
              background: 'white',
              border: '1px solid #e5e5e5',
              borderRadius: '16px',
              overflow: 'hidden'
            }}>
              <div style={{
                padding: '14px 16px',
                borderBottom: '1px solid #f0f0f0'
              }}>
                <div style={{
                  fontSize: '14px',
                  fontWeight: '700',
                  color: '#1d1d1f'
                }}>
                  {showrooms.length} Showrooms
                </div>
              </div>
              <div style={{
                maxHeight: '320px',
                overflowY: 'auto',
                padding: '12px'
              }}>
                {showrooms.length > 0 ? (
                  showrooms.map(showroom => (
                    <div
                      key={showroom.id}
                      style={{
                        border: '1px solid #e5e5e5',
                        borderRadius: '12px',
                        padding: '14px',
                        marginBottom: '10px',
                        transition: 'all 0.2s'
                      }}
                      onMouseEnter={e => e.currentTarget.style.borderColor = '#e8531a'}
                      onMouseLeave={e => e.currentTarget.style.borderColor = '#e5e5e5'}
                    >
                      <div style={{
                        fontSize: '13px',
                        fontWeight: '700',
                        color: '#1d1d1f',
                        marginBottom: '4px'
                      }}>
                        {showroom.name}
                        {showroom.is_authorized && (
                          <span style={{
                            display: 'inline-block',
                            background: '#fff8f5',
                            border: '1px solid #fde8da',
                            color: '#e8531a',
                            fontSize: '10px',
                            fontWeight: '700',
                            borderRadius: '4px',
                            padding: '2px 6px',
                            marginLeft: '8px'
                          }}>
                            Authorized
                          </span>
                        )}
                      </div>
                      <div style={{
                        fontSize: '12px',
                        color: '#6e6e73',
                        marginBottom: '6px'
                      }}>
                        {showroom.address}
                      </div>
                      <div style={{
                        display: 'flex',
                        gap: '6px',
                        alignItems: 'center',
                        fontSize: '12px',
                        color: '#6e6e73',
                        marginBottom: '3px'
                      }}>
                        <IconMap />
                        <span>{showroom.city}</span>
                      </div>
                      {showroom.phone && (
                        <div style={{
                          display: 'flex',
                          gap: '6px',
                          alignItems: 'center',
                          fontSize: '12px',
                          color: '#6e6e73',
                          marginBottom: '3px'
                        }}>
                          <IconPhone />
                          <span>{showroom.phone}</span>
                        </div>
                      )}
                      {showroom.working_hours && (
                        <div style={{
                          display: 'flex',
                          gap: '6px',
                          alignItems: 'center',
                          fontSize: '12px',
                          color: '#6e6e73',
                          marginBottom: '3px'
                        }}>
                          <IconClock />
                          <span>{showroom.working_hours}</span>
                        </div>
                      )}
                      <div style={{
                        display: 'flex',
                        gap: '8px',
                        marginTop: '10px'
                      }}>
                        <a
                          href={`https://www.google.com/maps/dir/?api=1&destination=${showroom.lat},${showroom.lng}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          style={{
                            border: '1px solid #d2d2d7',
                            borderRadius: '8px',
                            padding: '7px 14px',
                            fontSize: '12px',
                            fontWeight: '600',
                            background: 'white',
                            cursor: 'pointer',
                            flex: '1',
                            textAlign: 'center',
                            textDecoration: 'none',
                            color: '#1d1d1f',
                            fontFamily: 'inherit'
                          }}
                          onMouseEnter={e => {
                            e.currentTarget.style.borderColor = '#e8531a';
                            e.currentTarget.style.color = '#e8531a';
                          }}
                          onMouseLeave={e => {
                            e.currentTarget.style.borderColor = '#d2d2d7';
                            e.currentTarget.style.color = '#1d1d1f';
                          }}
                        >
                          Directions
                        </a>
                        {showroom.phone && (
                          <button
                            onClick={() => window.open('tel:'+showroom.phone)}
                            style={{
                              background: '#e8531a',
                              color: 'white',
                              border: 'none',
                              borderRadius: '8px',
                              padding: '7px 14px',
                              fontSize: '12px',
                              fontWeight: '700',
                              cursor: 'pointer',
                              flex: '1',
                              fontFamily: 'inherit'
                            }}
                            onMouseEnter={e => e.currentTarget.style.background = '#c94415'}
                            onMouseLeave={e => e.currentTarget.style.background = '#e8531a'}
                          >
                            Call
                          </button>
                        )}
                      </div>
                    </div>
                  ))
                ) : (
                  <div style={{
                    padding: '24px',
                    textAlign: 'center',
                    fontSize: '13px',
                    color: '#6e6e73'
                  }}>
                    No showrooms found for this brand
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* SIMILAR CARS SECTION */}
        {similarCars.length > 0 && (
          <div style={{ marginTop: '32px' }}>
            <div style={{ marginBottom: '16px' }}>
              <div style={{
                display: 'inline-flex',
                alignItems: 'center',
                background: '#fff8f5',
                border: '1px solid #e8531a',
                borderRadius: '6px',
                padding: '3px 10px',
                fontSize: '11px',
                fontWeight: '700',
                color: '#e8531a',
                textTransform: 'uppercase',
                letterSpacing: '1px',
                marginBottom: '8px',
              }}>
                Similar Cars
              </div>
              <h2 style={{
                fontSize: isMobile ? '18px' : '22px',
                fontWeight: '800',
                color: '#1d1d1f',
                letterSpacing: '-0.5px',
                margin: 0,
              }}>
                You Might Also Like
              </h2>
            </div>
            <div style={{
              display: 'grid',
              gridTemplateColumns: `repeat(auto-fill, minmax(${isMobile ? '160px' : '200px'}, 1fr))`,
              gap: '16px'
            }}>
              {similarCars.map(similarCar => (
                <div
                  key={similarCar.id}
                  onClick={() => navigate(`/cars/${similarCar.slug}`)}
                  style={{
                    background: 'white',
                    border: '1px solid #e5e5e5',
                    borderRadius: '14px',
                    overflow: 'hidden',
                    transition: 'all 0.2s',
                    cursor: 'pointer'
                  }}
                  onMouseEnter={e => {
                    e.currentTarget.style.borderColor = '#e8531a';
                    e.currentTarget.style.transform = 'translateY(-2px)';
                    e.currentTarget.style.boxShadow = '0 8px 24px rgba(232,83,26,0.1)';
                  }}
                  onMouseLeave={e => {
                    e.currentTarget.style.borderColor = '#e5e5e5';
                    e.currentTarget.style.transform = 'translateY(0)';
                    e.currentTarget.style.boxShadow = 'none';
                  }}
                >
                  <img 
                    src={similarCar.images?.[0] || 'https://placehold.co/300x200/f5f5f7/6e6e73?text=Car'} 
                    alt={`${similarCar.brand} ${similarCar.name}`} 
                    style={{
                      width: '100%',
                      height: isMobile ? '110px' : '140px',
                      objectFit: 'cover',
                      background: '#f5f5f7'
                    }}
                  />
                  <div style={{ padding: isMobile ? '10px' : '14px' }}>
                    <div style={{
                      fontSize: '10px',
                      fontWeight: '700',
                      color: '#e8531a',
                      textTransform: 'uppercase',
                      letterSpacing: '1px',
                      marginBottom: '2px'
                    }}>
                      {similarCar.brand}
                    </div>
                    <div style={{
                      fontSize: isMobile ? '12px' : '13px',
                      fontWeight: '800',
                      color: '#1d1d1f',
                      marginBottom: '4px',
                      lineHeight: '1.3'
                    }}>
                      {similarCar.name}
                    </div>
                    <div style={{
                      fontSize: isMobile ? '13px' : '14px',
                      fontWeight: '800',
                      color: '#e8531a'
                    }}>
                      {formatNPR(similarCar.ex_showroom_price)}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* COMPARE SECTION */}
        {similarCars.length > 0 && (
          <div style={{ marginTop: '32px', marginBottom: '40px' }}>
            <div style={{ marginBottom: '16px' }}>
              <div style={{
                display: 'inline-flex',
                alignItems: 'center',
                background: '#fff8f5',
                border: '1px solid #e8531a',
                borderRadius: '6px',
                padding: '3px 10px',
                fontSize: '11px',
                fontWeight: '700',
                color: '#e8531a',
                textTransform: 'uppercase',
                letterSpacing: '1px',
                marginBottom: '8px',
              }}>
                Compare
              </div>
              <h2 style={{
                fontSize: isMobile ? '18px' : '22px',
                fontWeight: '800',
                color: '#1d1d1f',
                letterSpacing: '-0.5px',
                margin: 0,
              }}>
                Compare with Similar
              </h2>
            </div>
            <div style={{
              display: 'grid',
              gridTemplateColumns: `repeat(auto-fill, minmax(${isMobile ? '100%' : '280px'}, 1fr))`,
              gap: '16px'
            }}>
              {similarCars.slice(0, 3).map(similarCar => (
                <div
                  key={similarCar.id}
                  style={{
                    background: 'white',
                    border: '1px solid #e5e5e5',
                    borderRadius: '14px',
                    padding: '16px',
                    transition: 'all 0.2s'
                  }}
                  onMouseEnter={e => e.currentTarget.style.borderColor = '#e8531a'}
                  onMouseLeave={e => e.currentTarget.style.borderColor = '#e5e5e5'}
                >
                  <div style={{ display: 'flex', gap: '12px', alignItems: 'center' }}>
                    <img 
                      src={similarCar.images?.[0] || 'https://placehold.co/100x100/f5f5f7/6e6e73?text=Car'} 
                      alt={`${similarCar.brand} ${similarCar.name}`} 
                      style={{
                        width: '56px',
                        height: '56px',
                        objectFit: 'cover',
                        borderRadius: '8px'
                      }}
                    />
                    <div>
                      <div style={{
                        fontSize: '13px',
                        fontWeight: '800',
                        color: '#1d1d1f'
                      }}>
                        {similarCar.name}
                      </div>
                      <div style={{
                        fontSize: '11px',
                        color: '#6e6e73'
                      }}>
                        {similarCar.brand}
                      </div>
                    </div>
                  </div>
                  <div style={{ marginTop: '12px' }}>
                    <div style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      fontSize: '12px',
                      padding: '5px 0',
                      borderBottom: '1px solid #f5f5f5'
                    }}>
                      <span style={{ color: '#6e6e73' }}>Price</span>
                      <span style={{ color: '#1d1d1f', fontWeight: '600' }}>{formatNPR(similarCar.ex_showroom_price)}</span>
                    </div>
                    <div style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      fontSize: '12px',
                      padding: '5px 0',
                      borderBottom: '1px solid #f5f5f5'
                    }}>
                      <span style={{ color: '#6e6e73' }}>Engine</span>
                      <span style={{ color: '#1d1d1f', fontWeight: '600' }}>{similarCar.engine_cc} cc</span>
                    </div>
                    <div style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      fontSize: '12px',
                      padding: '5px 0',
                      borderBottom: '1px solid #f5f5f5'
                    }}>
                      <span style={{ color: '#6e6e73' }}>Fuel</span>
                      <span style={{ color: '#1d1d1f', fontWeight: '600' }}>{similarCar.fuel_type}</span>
                    </div>
                    <div style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      fontSize: '12px',
                      padding: '5px 0'
                    }}>
                      <span style={{ color: '#6e6e73' }}>Transmission</span>
                      <span style={{ color: '#1d1d1f', fontWeight: '600' }}>{similarCar.transmission}</span>
                    </div>
                  </div>
                  <button
                    onClick={() => {
                      clearCompare()
                      addToCompare(car)
                      addToCompare(similarCar)
                      navigate('/compare')
                    }}
                    style={{
                      marginTop: '12px',
                      border: '1px solid #d2d2d7',
                      borderRadius: '8px',
                      padding: '8px',
                      fontSize: '12px',
                      fontWeight: '600',
                      background: 'white',
                      cursor: 'pointer',
                      width: '100%',
                      fontFamily: 'inherit'
                    }}
                    onMouseEnter={e => {
                      e.currentTarget.style.borderColor = '#e8531a';
                      e.currentTarget.style.color = '#e8531a';
                    }}
                    onMouseLeave={e => {
                      e.currentTarget.style.borderColor = '#d2d2d7';
                      e.currentTarget.style.color = '#1d1d1f';
                    }}
                  >
                    Compare
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* EMI MODAL */}
      {showEmiModal && (
        <div 
          style={{
            position: 'fixed',
            inset: '0',
            background: 'rgba(0,0,0,0.5)',
            zIndex: '100',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '16px'
          }}
          onClick={() => setShowEmiModal(false)}
        >
          <div 
            style={{
              background: 'white',
              borderRadius: '20px',
              padding: isMobile ? '20px' : '32px',
              width: '100%',
              maxWidth: '640px',
              maxHeight: '90vh',
              overflowY: 'auto'
            }}
            onClick={e => e.stopPropagation()}
          >
            <div style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              marginBottom: '20px'
            }}>
              <div style={{
                fontSize: '18px',
                fontWeight: '800',
                color: '#1d1d1f'
              }}>
                EMI Calculator for {car.name}
              </div>
              <button
                onClick={() => setShowEmiModal(false)}
                style={{
                  border: '1px solid #e5e5e5',
                  borderRadius: '8px',
                  padding: '6px 10px',
                  background: 'white',
                  cursor: 'pointer',
                  fontSize: '18px',
                  color: '#6e6e73',
                  fontFamily: 'inherit'
                }}
                onMouseEnter={e => e.currentTarget.style.borderColor = '#e8531a'}
                onMouseLeave={e => e.currentTarget.style.borderColor = '#e5e5e5'}
              >
                ×
              </button>
            </div>
            <div style={{ padding: '4px 0' }}>
              <InlineEmiCalculator price={car.ex_showroom_price} carName={car.name} />
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

// Helper function to get color codes
const getColorCode = (color: string) => {
  const colors: Record<string, string> = {
    'White Pearl': '#f8f9fa',
    'Silver': '#c0c0c0',
    'Black': '#000000',
    'Red': '#dc2626',
    'Blue': '#2563eb',
    'Bronze': '#d97706'
  };
  return colors[color] || '#cccccc';
};

export default CarDetail;