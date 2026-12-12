const router = require('express').Router();
const PDFDocument = require('pdfkit');
const { query } = require('express-validator');
const Transaction = require('../models/Transaction');
const User = require('../models/User');
const validate = require('../middleware/validate');

const csvCell = (v) => `"${String(v ?? '').replace(/"/g, '""')}"`;
const ymd = (d) => new Date(d).toISOString().slice(0, 10);

router.get(
  '/export',
  [
    query('format').isIn(['pdf', 'csv']).withMessage('Choose pdf or csv.'),
    query('from').isISO8601().withMessage('Enter a valid start date.'),
    query('to').isISO8601().withMessage('Enter a valid end date.'),
  ],
  validate,
  async (req, res, next) => {
    try {
      const { format, from, to } = req.query;
      const [user, rows] = await Promise.all([
        User.findById(req.userId).lean(),
        Transaction.find({ user: req.userId, date: { $gte: new Date(from), $lte: new Date(to) } })
          .sort({ date: 1, createdAt: 1 }).lean(),
      ]);
      const name = `financeflow_${ymd(from)}_to_${ymd(to)}`;

      if (format === 'csv') {
        const lines = ['Date,Type,Category,Description,Amount'];
        rows.forEach((t) => lines.push([ymd(t.date), t.type, csvCell(t.category), csvCell(t.description), t.amount.toFixed(2)].join(',')));
        res.setHeader('Content-Type', 'text/csv; charset=utf-8');
        res.setHeader('Content-Disposition', `attachment; filename="${name}.csv"`);
        return res.send('\uFEFF' + lines.join('\n'));
      }

      // ---------- PDF ----------
      const income = rows.filter((t) => t.type === 'income').reduce((s, t) => s + t.amount, 0);
      const expense = rows.filter((t) => t.type === 'expense').reduce((s, t) => s + t.amount, 0);
      const byCat = {};
      rows.filter((t) => t.type === 'expense').forEach((t) => { byCat[t.category] = (byCat[t.category] || 0) + t.amount; });
      // PDF base fonts lack currency symbols, so the ISO code is used instead.
      const fmt = (n) => `${user.currency} ${n.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

      res.setHeader('Content-Type', 'application/pdf');
      res.setHeader('Content-Disposition', `attachment; filename="${name}.pdf"`);
      const doc = new PDFDocument({ margin: 48, size: 'A4' });
      doc.pipe(res);

      doc.fontSize(22).fillColor('#0F4C47').text('FinanceFlow statement');
      doc.moveDown(0.2).fontSize(10).fillColor('#555')
        .text(`${user.name}  |  ${ymd(from)} to ${ymd(to)}  |  Generated ${ymd(new Date())}`);
      doc.moveDown(1);

      const summary = [['Total income', fmt(income)], ['Total expenses', fmt(expense)], ['Net savings', fmt(income - expense)],
        ['Savings rate', income > 0 ? `${Math.round(((income - expense) / income) * 100)}%` : '-']];
      summary.forEach(([k, v]) => {
        const y = doc.y;
        doc.fontSize(11).fillColor('#222').text(k, 48, y, { width: 200 });
        doc.font('Helvetica-Bold').text(v, 250, y, { width: 290, align: 'right' }).font('Helvetica');
      });

      doc.moveDown(1.2).fontSize(13).fillColor('#0F4C47').text('Spending by category');
      doc.moveDown(0.4);
      const cats = Object.entries(byCat).sort((a, b) => b[1] - a[1]);
      if (!cats.length) doc.fontSize(10).fillColor('#777').text('No expenses in this period.');
      cats.forEach(([c, v]) => {
        const y = doc.y;
        doc.fontSize(10).fillColor('#222').text(c, 48, y, { width: 280 });
        doc.text(`${Math.round((v / expense) * 100)}%`, 330, y, { width: 50, align: 'right' });
        doc.text(fmt(v), 390, y, { width: 150, align: 'right' });
      });

      doc.moveDown(1.2).fontSize(13).fillColor('#0F4C47').text('Transactions');
      doc.moveDown(0.4);
      const head = () => {
        const y = doc.y;
        doc.rect(48, y - 3, 499, 18).fill('#E8EFEE');
        doc.fillColor('#0F4C47').fontSize(9).font('Helvetica-Bold');
        doc.text('Date', 54, y, { width: 64 }).text('Category', 120, y, { width: 120 })
          .text('Description', 242, y, { width: 150 }).text('Amount', 394, y, { width: 146, align: 'right' });
        doc.font('Helvetica').moveDown(0.9);
      };
      head();
      rows.forEach((t) => {
        if (doc.y > 770) { doc.addPage(); head(); }
        const y = doc.y;
        doc.fontSize(9).fillColor('#222');
        doc.text(ymd(t.date), 54, y, { width: 64 }).text(t.category, 120, y, { width: 120, lineBreak: false })
          .text(t.description || '-', 242, y, { width: 150, lineBreak: false });
        doc.fillColor(t.type === 'income' ? '#1F7A4D' : '#B3382A')
          .text(`${t.type === 'income' ? '+' : '-'} ${fmt(t.amount)}`, 394, y, { width: 146, align: 'right' });
        doc.moveDown(0.7);
      });
      if (!rows.length) doc.fontSize(10).fillColor('#777').text('No transactions in this period.', 54);
      doc.end();
    } catch (e) { next(e); }
  }
);

module.exports = router;
