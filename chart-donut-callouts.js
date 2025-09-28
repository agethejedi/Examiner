export const DoughnutCallouts = {
  id: 'doughnut-callouts',
  afterDatasetsDraw(chart, args, opts) {
    const {ctx, chartArea, _metasets} = chart;
    const meta = _metasets?.[0];
    if (!meta) return;

    const centerX = (chartArea.left + chartArea.right) / 2;
    const centerY = (chartArea.top + chartArea.bottom) / 2;
    const outerR = meta.data[0]?.outerRadius ?? 0;

    ctx.save();
    ctx.font = (opts && opts.font) || '12px Inter, system-ui, sans-serif';
    ctx.fillStyle = (opts && opts.color) || '#e7f2ff';
    ctx.strokeStyle = (opts && opts.lineColor) || '#9fb3c8';
    ctx.lineWidth = 1;

    meta.data.forEach((arc, idx) => {
      const val = chart.data.datasets[0].data[idx];
      if (!val) return;

      const angle = (arc.startAngle + arc.endAngle) / 2;
      const r = outerR + (opts?.gap ?? 10);
      const x = centerX + Math.cos(angle) * r;
      const y = centerY + Math.sin(angle) * r;

      const outR = outerR + (opts?.leader ?? 26);
      const outX = centerX + Math.cos(angle) * outR;
      const outY = centerY + Math.sin(angle) * outR;

      const side = x < centerX ? -1 : 1;
      const labelX = outX + side * (opts?.labelPad ?? 34);
      const labelY = outY;

      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(outX, outY);
      ctx.lineTo(labelX - side * 6, labelY);
      ctx.stroke();

      const label = `${chart.data.labels[idx]} — ${val}`;
      ctx.textAlign = side === 1 ? 'left' : 'right';
      ctx.textBaseline = 'middle';
      ctx.fillText(label, labelX, labelY);
    });

    ctx.restore();
  }
};