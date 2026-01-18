// ====== DOM ELEMENTS ======
const salaryInput = document.getElementById('salary');
const rentInput = document.getElementById('rent');
const pensionInput = document.getElementById('pension');

const turnoverInput = document.getElementById('turnover');
const profitInput = document.getElementById('profit');
const assetsInput = document.getElementById('assets');

const breakdown = document.getElementById('breakdown');
const resultSection = document.getElementById('result');

// ====== CURRENCY FORMAT (LOCALIZATION) ======
const formatCurrency = amount =>
  new Intl.NumberFormat('en-NG', {
    style: 'currency',
    currency: 'NGN'
  }).format(amount);

// ====== TAB SWITCHING ======
document.querySelectorAll('.tab').forEach(tab => {
  tab.addEventListener('click', () => {
    document.querySelectorAll('.tab').forEach(t => t.classList.remove('active'));
    document.querySelectorAll('.panel').forEach(p => p.classList.remove('active'));

    tab.classList.add('active');
    document.getElementById(tab.dataset.tab).classList.add('active');
  });
});

// ====== INDIVIDUAL TAX ======
function calculateIndividual() {
  const salary = Number(salaryInput.value) || 0;
  const rent = Number(rentInput.value) || 0;
  const pension = Number(pensionInput.value) || 0;

  const rentRelief = Math.min(500000, rent * 0.2);
  const taxableIncome = Math.max(0, salary - pension - rentRelief);

  const brackets = [
    { min: 0, max: 800000, rate: 0 },
    { min: 800000, max: 3000000, rate: 0.15 },
    { min: 3000000, max: 12000000, rate: 0.18 },
    { min: 12000000, max: 25000000, rate: 0.21 },
    { min: 25000000, max: 50000000, rate: 0.23 },
    { min: 50000000, max: Infinity, rate: 0.25 }
  ];

  let totalTax = 0;
  const bracketTaxes = [];

  for (const b of brackets) {
    const portion = Math.max(0, Math.min(taxableIncome, b.max) - b.min);
    const t = portion * b.rate;
    bracketTaxes.push({ range: `${b.min === 0 ? 0 : b.min.toLocaleString()} - ${b.max === Infinity ? '∞' : b.max.toLocaleString()}`, rate: b.rate, tax: Math.round(t) });
    totalTax += t;
  }

  totalTax = Math.round(totalTax);

  // build readable breakdown text
  const taxDetailLines = [];
  taxDetailLines.push(`Pension contribution: ${formatCurrency(pension)}`);
  taxDetailLines.push(`Rent relief applied: ${formatCurrency(rentRelief)}`);
  taxDetailLines.push(`Taxable income: ${formatCurrency(taxableIncome)}`);
  taxDetailLines.push('Bracket taxes:');
  for (const bt of bracketTaxes) {
    if (bt.tax > 0) taxDetailLines.push(` • ${bt.range} @ ${Math.round(bt.rate * 100)}%: ${formatCurrency(bt.tax)}`);
  }
  const taxDetail = taxDetailLines.join('\n');

  const netDetail = `Gross: ${formatCurrency(salary)}\nTax: ${formatCurrency(totalTax)}\nNet: ${formatCurrency(salary - totalTax)}`;
  const rateDetail = `Effective rate = (${formatCurrency(totalTax)} / ${formatCurrency(salary)}) * 100 = ${(salary ? ((totalTax / salary) * 100).toFixed(2) : '0')}%`;

  showResult(salary, totalTax, { taxDetail, netDetail, rateDetail });
}

// ====== COMPANY TAX ======
function calculateCompany() {
  const turnover = Number(turnoverInput.value) || 0;
  const profit = Number(profitInput.value) || 0;
  const assets = Number(assetsInput.value) || 0;

  const isSmallCompany = turnover <= 100000000 && assets <= 250000000;

  let tax = 0;
  let taxDetail = '';

  if (isSmallCompany) {
    tax = 0;
    taxDetail = 'Small company exemption (turnover/assets within threshold) — no CIT or development levy applied.';
  } else {
    const cit = Math.round(profit * 0.30);
    const devLevy = Math.round(profit * 0.04);
    tax = cit + devLevy;
    taxDetail = `CIT (30%): ${formatCurrency(cit)}\nDevelopment levy (4%): ${formatCurrency(devLevy)}\nTotal: ${formatCurrency(tax)}`;
  }

  const netDetail = `Profit before tax: ${formatCurrency(profit)}\nTax: ${formatCurrency(tax)}\nNet after tax: ${formatCurrency(profit - tax)}`;
  const rateDetail = profit ? `Effective rate = ${(tax / profit * 100).toFixed(2)}%` : 'Effective rate = 0%';

  showResult(profit, tax, { taxDetail, netDetail, rateDetail });
}

// ====== DISPLAY RESULT ======
function showResult(baseAmount, taxAmount, details = {}) {
  resultSection.classList.remove('hidden');

  // Validate base amount to avoid division by zero / NaN
  if (!baseAmount && baseAmount !== 0) {
    breakdown.innerHTML = `<p>Please enter a valid amount.</p>`;
    return;
  }

  const totalTax = Math.max(0, Math.round(taxAmount));
  const afterTax = baseAmount - totalTax;
  const effectiveRate = baseAmount ? (totalTax / baseAmount) * 100 : 0;

  // escape single quotes for attribute embedding
  const esc = s => (s || '').toString().replace(/'/g, "&#39;");

  const taxTip = esc(details.taxDetail || `Tax: ${formatCurrency(totalTax)}`);
  const netTip = esc(details.netDetail || `Net: ${formatCurrency(afterTax)}`);
  const rateTip = esc(details.rateDetail || `Rate: ${effectiveRate.toFixed(2)}%`);

  breakdown.innerHTML = `
    <p><strong>Total Tax Paid:</strong> ${formatCurrency(totalTax)} <span class="info" data-tip='${taxTip}'>❓</span></p>
    <p><strong>Amount Left After Tax:</strong> ${formatCurrency(afterTax)} <span class="info" data-tip='${netTip}'>❓</span></p>
    <p><strong>Effective Tax Rate:</strong> ${effectiveRate.toFixed(2)}% <span class="info" data-tip='${rateTip}'>❓</span></p>
  `;

  setupInfoClicks();
}

// allow click to toggle tooltip for touch devices / persistent view
function setupInfoClicks() {
  // close any open popovers when clicking outside
  document.addEventListener('click', (e) => {
    const infos = document.querySelectorAll('.info');
    if (e.target.classList && e.target.classList.contains('info')) {
      // toggle the clicked one
      e.target.classList.toggle('open');
    } else {
      infos.forEach(i => i.classList.remove('open'));
    }
  }, { once: false });
}
