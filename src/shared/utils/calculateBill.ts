// Official Phase 3 Tariff Calculation Utility
// - First 100 units: ₹3.50/unit
// - Next 100 units (101–200): ₹4.80/unit
// - Above 200 units: ₹6.00/unit
// - Fixed charge: ₹50/month
// - Tax: 5% of (energy + fixed)
export interface BillCalculation {
  energyCharge: number;
  fixedCharge: number;
  taxAmount: number;
  totalAmount: number;
}

export function calculateBill(units: number): BillCalculation {
  const safeUnits = Math.max(0, units);
  let remaining = safeUnits;
  let energy = 0;

  const slab1 = Math.min(remaining, 100);
  energy += slab1 * 3.5;
  remaining -= slab1;

  if (remaining > 0) {
    const slab2 = Math.min(remaining, 100);
    energy += slab2 * 4.8;
    remaining -= slab2;
  }

  if (remaining > 0) {
    energy += remaining * 6.0;
  }

  const energyCharge = Math.round(energy * 100) / 100;
  const fixedCharge = 50;
  const taxAmount = Math.round((energyCharge + fixedCharge) * 0.05 * 100) / 100;
  const totalAmount = Math.round((energyCharge + fixedCharge + taxAmount) * 100) / 100;

  return { energyCharge, fixedCharge, taxAmount, totalAmount };
}
