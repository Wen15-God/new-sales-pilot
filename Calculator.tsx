import React, { useState, useEffect, useMemo } from 'react';
import { Region, CalculatorInputs, CalculationResult } from '../types';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip, Legend } from 'recharts';
import { DollarSign, Scale, TrendingUp, Calculator as CalcIcon, Info, Copy, Check } from 'lucide-react';

const Calculator: React.FC = () => {
  const [region, setRegion] = useState<Region>(Region.AU);
  const [inputs, setInputs] = useState<CalculatorInputs>({
    costPrice: 100,
    weight: 1,
    length: 10,
    width: 10,
    height: 10,
    multiplier: 2,
  });

  const [result, setResult] = useState<CalculationResult | null>(null);
  const [copied, setCopied] = useState(false);

  const calculate = useMemo(() => {
    const { costPrice, weight, length, width, height, multiplier } = inputs;

    if (region === Region.AU) {
      // Australia Formula
      
      // 1. Volumetric Weight: (L * W * H) / 6000
      const volWeight = (length * width * height) / 6000;
      
      // 2. Chargeable Weight: Higher of Actual vs Volumetric
      const chargeableWeight = Math.max(weight, volWeight);
      
      // 3. Cost Part: (Cost * 10%) + ((Cost * 110%) * 3%) -> Simplifies to Cost * 0.133
      const costPart = (costPrice * 0.10) + ((costPrice * 1.10) * 0.03);
      
      // 4. Base Shipping: (Chargeable Weight * 10) + 180
      const baseShipping = (chargeableWeight * 10) + 180;
      
      // 5. Shipping Part: (Base Shipping * 110%) + ((Base Shipping * 110%) * 3%)
      const shippingPart = (baseShipping * 1.10) + ((baseShipping * 1.10) * 0.03);
      
      // 6. Total Add-on
      const totalAddOn = costPart + shippingPart;
      
      // 7. Base Selling Price
      const baseSellingPrice = costPrice + totalAddOn;
      
      // 8. Final Quote Price
      const finalPrice = baseSellingPrice * multiplier;

      return {
        region: Region.AU,
        finalPrice,
        baseSellingPrice,
        totalAddOn,
        volumetricWeight: volWeight,
        chargeableWeight,
        costPart,
        shippingBase: baseShipping,
        shippingPart
      };

    } else {
      // Singapore Formula

      // 1. Volume (CBM): (L * W * H) / 1,000,000
      const volumeCBM = (length * width * height) / 1000000;

      // 2. Determine Shipping Base Price
      let shippingBase = 0;
      if (volumeCBM < 0.55) {
        shippingBase = 250;
      } else if (volumeCBM >= 0.55 && volumeCBM <= 1) {
        shippingBase = 416;
      } else {
        // Volume > 1
        shippingBase = volumeCBM * 416;
      }

      // 3. Part A: Cost Price * 3%
      const partA = costPrice * 0.03;

      // 4. Inner Margin: 0.85 * Cost Price * 9%
      const innerMargin = (costPrice * 0.85) * 0.09;

      // 5. Part B Total: (Inner Margin + Shipping Base Price) * 103%
      const partBTotal = (innerMargin + shippingBase) * 1.03;

      // 6. Total Add-on: Part A + Part B Total
      const totalAddOn = partA + partBTotal;

      // 7. Base Selling Price
      const baseSellingPrice = costPrice + totalAddOn;

      // 8. Final Quote Price
      const finalPrice = baseSellingPrice * multiplier;

      return {
        region: Region.SG,
        finalPrice,
        baseSellingPrice,
        totalAddOn,
        volumeCBM,
        shippingBase,
        partA,
        partBTotal,
        innerMargin
      };
    }
  }, [inputs, region]);

  useEffect(() => {
    setResult(calculate);
  }, [calculate]);

  const handleChange = (field: keyof CalculatorInputs, value: string) => {
    if (value === '') {
       setInputs(prev => ({ ...prev, [field]: 0 })); 
       return;
    }
    const numValue = parseFloat(value);
    setInputs(prev => ({
      ...prev,
      [field]: isNaN(numValue) ? 0 : numValue
    }));
  };

  const handleCopy = () => {
    if (!result) return;
    const text = `
PRICE BREAKDOWN (${region})
---------------------------
Cost: ¥${inputs.costPrice}
Dims: ${inputs.length}x${inputs.width}x${inputs.height} cm
${region === Region.AU ? `Weight: ${inputs.weight} kg` : ''}
---------------------------
Base Price: ¥${result.baseSellingPrice.toFixed(2)}
Multiplier: x${inputs.multiplier}
FINAL PRICE: ¥${result.finalPrice.toFixed(2)}
    `.trim();
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const chartData = useMemo(() => {
    if (!result) return [];
    const profit = result.finalPrice - result.baseSellingPrice;
    return [
      { name: 'Product Cost', value: inputs.costPrice },
      { name: 'Logistics/Fees', value: result.totalAddOn },
      { name: 'Net Profit', value: profit }
    ].filter(i => i.value > 0);
  }, [result, inputs.costPrice]);

  const COLORS = ['#94a3b8', '#f59e0b', '#10b981'];

  return (
    <div className="w-full h-full flex flex-col gap-4 p-4 lg:p-6 max-w-7xl mx-auto overflow-y-auto bg-slate-50/50">
      
      {/* Header & Region Selector */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 bg-white p-4 rounded-2xl shadow-sm border border-slate-200">
        <div className="flex items-center gap-3">
          <div className="p-2.5 bg-indigo-600 rounded-xl shadow-lg shadow-indigo-200">
            <CalcIcon className="w-5 h-5 text-white" />
          </div>
          <div>
            <h2 className="text-lg font-bold text-slate-800 leading-tight">Profit Calculator</h2>
            <p className="text-xs text-slate-500 font-medium">Regional Pricing logic applied</p>
          </div>
        </div>
        
        <div className="flex p-1 bg-slate-100 rounded-xl w-full sm:w-auto">
          <button 
            onClick={() => setRegion(Region.AU)}
            className={`flex-1 sm:flex-none px-6 py-2.5 rounded-lg text-sm font-bold transition-all ${region === Region.AU ? 'bg-white text-indigo-600 shadow-sm' : 'text-slate-500 hover:text-slate-700'}`}
          >
            Australia 🇦🇺
          </button>
          <button 
            onClick={() => setRegion(Region.SG)}
            className={`flex-1 sm:flex-none px-6 py-2.5 rounded-lg text-sm font-bold transition-all ${region === Region.SG ? 'bg-white text-indigo-600 shadow-sm' : 'text-slate-500 hover:text-slate-700'}`}
          >
            Singapore 🇸🇬
          </button>
        </div>
      </div>

      <div className="flex flex-col lg:flex-row gap-6">
        
        {/* Inputs Section */}
        <div className="flex-1 bg-white rounded-2xl shadow-sm border border-slate-200 p-6">
          <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-6 flex items-center gap-2">
            <Info className="w-4 h-4 text-indigo-500" /> Shipment Details
          </h3>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Cost Price */}
            <div className="space-y-2 md:col-span-2">
              <label className="text-xs font-bold uppercase tracking-wider text-slate-500">Cost Price (CNY)</label>
              <div className="relative group">
                <DollarSign className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 group-focus-within:text-indigo-500 transition-colors" />
                <input
                  type="number"
                  inputMode="decimal"
                  value={inputs.costPrice || ''}
                  onChange={(e) => handleChange('costPrice', e.target.value)}
                  className="w-full pl-9 pr-4 py-3.5 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 focus:outline-none transition-all text-slate-800 font-bold text-lg"
                  placeholder="0.00"
                />
              </div>
            </div>

            {/* Dimensions */}
            <div className="space-y-2 md:col-span-2">
              <label className="text-xs font-bold uppercase tracking-wider text-slate-500">Dimensions (cm)</label>
              <div className="grid grid-cols-3 gap-3">
                {['length', 'width', 'height'].map((dim) => (
                  <div key={dim} className="relative group">
                    <input
                      type="number"
                      inputMode="decimal"
                      value={inputs[dim as keyof CalculatorInputs] || ''}
                      onChange={(e) => handleChange(dim as keyof CalculatorInputs, e.target.value)}
                      className="w-full px-3 py-3.5 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 focus:outline-none text-center text-slate-800 font-bold text-base"
                      placeholder={dim.charAt(0).toUpperCase()}
                    />
                    <span className="absolute right-2 top-1/2 -translate-y-1/2 text-[10px] font-bold text-slate-400 pointer-events-none uppercase">{dim.charAt(0)}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Weight (AU Only) */}
            {region === Region.AU && (
              <div className="space-y-2">
                <label className="text-xs font-bold uppercase tracking-wider text-slate-500">Weight (kg)</label>
                <div className="relative group">
                  <Scale className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 group-focus-within:text-indigo-500" />
                  <input
                    type="number"
                    inputMode="decimal"
                    value={inputs.weight || ''}
                    onChange={(e) => handleChange('weight', e.target.value)}
                    className="w-full pl-9 pr-4 py-3.5 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 focus:outline-none transition-all text-slate-800 font-bold text-base"
                    placeholder="0.0"
                  />
                </div>
              </div>
            )}

            {/* Multiplier */}
            <div className={`space-y-2 ${region === Region.SG ? 'md:col-span-2' : ''}`}>
              <label className="text-xs font-bold uppercase tracking-wider text-slate-500">Markup Multiplier</label>
              <div className="relative group">
                <TrendingUp className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 group-focus-within:text-indigo-500" />
                <input
                  type="number"
                  inputMode="decimal"
                  value={inputs.multiplier || ''}
                  onChange={(e) => handleChange('multiplier', e.target.value)}
                  className="w-full pl-9 pr-4 py-3.5 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 focus:outline-none transition-all text-slate-800 font-bold text-base"
                  placeholder="2.0"
                />
              </div>
            </div>

          </div>
        </div>

        {/* Results Section */}
        {result && (
          <div className="flex-1 flex flex-col gap-4 animate-in fade-in slide-in-from-bottom-4 duration-500 pb-8 md:pb-0">
            
            {/* Final Price Card */}
            <div className="bg-slate-900 text-white rounded-2xl p-6 shadow-xl relative overflow-hidden group">
              <div className="absolute top-0 right-0 w-40 h-40 bg-indigo-500 rounded-full blur-3xl opacity-20 -mr-10 -mt-10 group-hover:opacity-30 transition-opacity"></div>
              
              <div className="flex justify-between items-start mb-4">
                <h3 className="text-slate-400 text-xs font-bold uppercase tracking-wider">Final Quote (CNY)</h3>
                <button 
                  onClick={handleCopy}
                  className="p-2 bg-white/5 hover:bg-white/10 rounded-lg transition-colors text-slate-300 hover:text-white backdrop-blur-sm"
                  title="Copy Breakdown"
                >
                  {copied ? <Check className="w-4 h-4 text-emerald-400" /> : <Copy className="w-4 h-4" />}
                </button>
              </div>
              
              <div className="text-5xl font-bold tracking-tight mb-8">
                ¥{result.finalPrice.toFixed(2)}
              </div>

              <div className="grid grid-cols-2 gap-4 border-t border-white/10 pt-4">
                <div>
                  <p className="text-slate-500 text-[10px] uppercase tracking-wider mb-1">Base Cost + Fees</p>
                  <p className="text-lg font-semibold text-indigo-200">¥{result.baseSellingPrice.toFixed(2)}</p>
                </div>
                <div>
                  <p className="text-slate-500 text-[10px] uppercase tracking-wider mb-1">Total Add-ons</p>
                  <p className="text-lg font-semibold text-amber-200">+¥{result.totalAddOn.toFixed(2)}</p>
                </div>
              </div>
            </div>

            {/* Breakdown & Chart */}
            <div className="bg-white rounded-2xl shadow-sm border border-slate-200 flex flex-col lg:flex-row overflow-hidden">
               {/* Chart */}
               <div className="p-4 flex-1 min-h-[200px] flex flex-col items-center justify-center border-b lg:border-b-0 lg:border-r border-slate-100">
                  <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-2 self-start">Profit Breakdown</h4>
                  <div className="w-full h-40">
                    <ResponsiveContainer width="100%" height="100%">
                      <PieChart>
                        <Pie
                          data={chartData}
                          cx="50%"
                          cy="50%"
                          innerRadius={35}
                          outerRadius={55}
                          paddingAngle={4}
                          dataKey="value"
                          stroke="none"
                        >
                          {chartData.map((entry, index) => (
                            <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                          ))}
                        </Pie>
                        <Tooltip 
                           formatter={(value: number) => `¥${value.toFixed(2)}`}
                           contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)', fontSize: '12px', fontWeight: 'bold' }}
                        />
                        <Legend verticalAlign="bottom" height={24} iconType="circle" wrapperStyle={{fontSize: '10px', fontWeight: 500}} />
                      </PieChart>
                    </ResponsiveContainer>
                  </div>
               </div>

               {/* Detailed Stats List */}
               <div className="p-5 flex-1 space-y-3 bg-slate-50/50">
                  <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-3">Calculated Metrics</h4>
                  
                  {region === Region.AU && (
                    <>
                      <div className="flex justify-between text-xs">
                        <span className="text-slate-500">Volumetric</span>
                        <span className="font-semibold text-slate-700">{result.volumetricWeight?.toFixed(2)} kg</span>
                      </div>
                      <div className="flex justify-between text-xs">
                        <span className="text-slate-500">Chargeable</span>
                        <span className="font-bold text-indigo-600 bg-indigo-50 px-1.5 py-0.5 rounded">{result.chargeableWeight?.toFixed(2)} kg</span>
                      </div>
                      <div className="w-full h-px bg-slate-200 my-1"></div>
                      <div className="flex justify-between text-xs">
                        <span className="text-slate-500">Base Shipping</span>
                        <span className="font-semibold text-slate-700">¥{result.shippingBase?.toFixed(2)}</span>
                      </div>
                    </>
                  )}

                  {region === Region.SG && (
                    <>
                      <div className="flex justify-between text-xs">
                        <span className="text-slate-500">Volume</span>
                        <span className="font-bold text-indigo-600 bg-indigo-50 px-1.5 py-0.5 rounded">{result.volumeCBM?.toFixed(4)} cbm</span>
                      </div>
                      <div className="w-full h-px bg-slate-200 my-1"></div>
                      <div className="flex justify-between text-xs">
                        <span className="text-slate-500">Base Shipping</span>
                        <span className="font-semibold text-slate-700">¥{result.shippingBase?.toFixed(2)}</span>
                      </div>
                       <div className="flex justify-between text-xs">
                        <span className="text-slate-500">Inner Margin</span>
                        <span className="font-semibold text-slate-700">¥{result.innerMargin?.toFixed(2)}</span>
                      </div>
                    </>
                  )}
               </div>
            </div>

          </div>
        )}
      </div>
    </div>
  );
};

export default Calculator;