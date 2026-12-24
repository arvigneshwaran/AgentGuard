// Lightweight canvas-based charting in grayscale
// No external charting library - drawn by hand

export class ChartRenderer {
  constructor(canvas) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.colors = {
      bar: '#666666',
      barHover: '#888888',
      line: '#ffffff',
      lineFill: 'rgba(255, 255, 255, 0.1)',
      grid: '#2a2a2a',
      text: '#888888',
      axis: '#3a3a3a',
    };
  }

  clear() {
    this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
  }

  // Draw a simple bar chart
  drawBarChart(data, options = {}) {
    const {
      padding = 40,
      barWidth = 40,
      maxValue = null,
      labels = [],
      colors = null
    } = options;

    this.clear();

    const width = this.canvas.width - padding * 2;
    const height = this.canvas.height - padding * 2;
    const max = maxValue || Math.max(...data.map(d => d.value));
    const barGap = (width - data.length * barWidth) / (data.length + 1);

    // Draw grid lines
    this.ctx.strokeStyle = this.colors.grid;
    this.ctx.lineWidth = 1;
    for (let i = 0; i <= 5; i++) {
      const y = padding + (height / 5) * i;
      this.ctx.beginPath();
      this.ctx.moveTo(padding, y);
      this.ctx.lineTo(this.canvas.width - padding, y);
      this.ctx.stroke();
    }

    // Draw bars
    data.forEach((item, i) => {
      const x = padding + barGap + i * (barWidth + barGap);
      const barHeight = (item.value / max) * height;
      const y = padding + height - barHeight;

      this.ctx.fillStyle = colors ? colors[i] : this.colors.bar;
      this.ctx.fillRect(x, y, barWidth, barHeight);

      // Draw label
      if (labels[i]) {
        this.ctx.fillStyle = this.colors.text;
        this.ctx.font = '11px Inter, sans-serif';
        this.ctx.textAlign = 'center';
        this.ctx.fillText(labels[i], x + barWidth / 2, this.canvas.height - padding + 15);
      }

      // Draw value
      this.ctx.fillStyle = this.colors.text;
      this.ctx.font = '12px JetBrains Mono, monospace';
      this.ctx.textAlign = 'center';
      this.ctx.fillText(item.value.toFixed(2), x + barWidth / 2, y - 5);
    });

    // Draw axes
    this.ctx.strokeStyle = this.colors.axis;
    this.ctx.lineWidth = 1;
    this.ctx.beginPath();
    this.ctx.moveTo(padding, padding);
    this.ctx.lineTo(padding, this.canvas.height - padding);
    this.ctx.lineTo(this.canvas.width - padding, this.canvas.height - padding);
    this.ctx.stroke();
  }

  // Draw a line chart
  drawLineChart(data, options = {}) {
    const {
      padding = 40,
      maxValue = null,
      minValue = 0,
      showPoints = true,
      fillArea = false
    } = options;

    this.clear();

    const width = this.canvas.width - padding * 2;
    const height = this.canvas.height - padding * 2;
    const max = maxValue !== null ? maxValue : Math.max(...data);
    const min = minValue;
    const range = max - min || 1;

    const stepX = width / (data.length - 1);

    // Draw grid lines
    this.ctx.strokeStyle = this.colors.grid;
    this.ctx.lineWidth = 1;
    for (let i = 0; i <= 5; i++) {
      const y = padding + (height / 5) * i;
      this.ctx.beginPath();
      this.ctx.moveTo(padding, y);
      this.ctx.lineTo(this.canvas.width - padding, y);
      this.ctx.stroke();
    }

    // Calculate points
    const points = data.map((value, i) => ({
      x: padding + i * stepX,
      y: padding + height - ((value - min) / range) * height
    }));

    // Draw fill area
    if (fillArea) {
      this.ctx.fillStyle = this.colors.lineFill;
      this.ctx.beginPath();
      this.ctx.moveTo(points[0].x, padding + height);
      points.forEach(p => this.ctx.lineTo(p.x, p.y));
      this.ctx.lineTo(points[points.length - 1].x, padding + height);
      this.ctx.closePath();
      this.ctx.fill();
    }

    // Draw line
    this.ctx.strokeStyle = this.colors.line;
    this.ctx.lineWidth = 2;
    this.ctx.beginPath();
    this.ctx.moveTo(points[0].x, points[0].y);
    points.forEach(p => this.ctx.lineTo(p.x, p.y));
    this.ctx.stroke();

    // Draw points
    if (showPoints) {
      points.forEach(p => {
        this.ctx.fillStyle = this.colors.line;
        this.ctx.beginPath();
        this.ctx.arc(p.x, p.y, 4, 0, Math.PI * 2);
        this.ctx.fill();
      });
    }

    // Draw axes
    this.ctx.strokeStyle = this.colors.axis;
    this.ctx.lineWidth = 1;
    this.ctx.beginPath();
    this.ctx.moveTo(padding, padding);
    this.ctx.lineTo(padding, this.canvas.height - padding);
    this.ctx.lineTo(this.canvas.width - padding, this.canvas.height - padding);
    this.ctx.stroke();
  }

  // Draw a box plot (for risk distribution)
  drawBoxPlot(data, options = {}) {
    const {
      padding = 40,
      boxWidth = 60,
      labels = []
    } = options;

    this.clear();

    const width = this.canvas.width - padding * 2;
    const height = this.canvas.height - padding * 2;
    const allValues = data.flatMap(d => d.values);
    const globalMin = Math.min(...allValues);
    const globalMax = Math.max(...allValues);
    const range = globalMax - globalMin || 1;

    const gap = width / data.length;

    data.forEach((item, i) => {
      const values = item.values.sort((a, b) => a - b);
      const q1 = values[Math.floor(values.length * 0.25)];
      const median = values[Math.floor(values.length * 0.5)];
      const q3 = values[Math.floor(values.length * 0.75)];
      const min = values[0];
      const max = values[values.length - 1];

      const centerX = padding + gap * i + gap / 2;
      const boxLeft = centerX - boxWidth / 2;
      const boxRight = centerX + boxWidth / 2;

      const y = (val) => padding + height - ((val - globalMin) / range) * height;

      // Draw whiskers
      this.ctx.strokeStyle = this.colors.bar;
      this.ctx.lineWidth = 2;
      this.ctx.beginPath();
      this.ctx.moveTo(centerX, y(min));
      this.ctx.lineTo(centerX, y(q1));
      this.ctx.moveTo(centerX, y(q3));
      this.ctx.lineTo(centerX, y(max));
      this.ctx.stroke();

      // Draw whisker caps
      this.ctx.beginPath();
      this.ctx.moveTo(centerX - 10, y(min));
      this.ctx.lineTo(centerX + 10, y(min));
      this.ctx.moveTo(centerX - 10, y(max));
      this.ctx.lineTo(centerX + 10, y(max));
      this.ctx.stroke();

      // Draw box
      this.ctx.fillStyle = this.colors.bar;
      this.ctx.fillRect(boxLeft, y(q3), boxWidth, y(q1) - y(q3));
      this.ctx.strokeStyle = this.colors.bar;
      this.ctx.strokeRect(boxLeft, y(q3), boxWidth, y(q1) - y(q3));

      // Draw median line
      this.ctx.strokeStyle = this.colors.line;
      this.ctx.lineWidth = 2;
      this.ctx.beginPath();
      this.ctx.moveTo(boxLeft, y(median));
      this.ctx.lineTo(boxRight, y(median));
      this.ctx.stroke();

      // Draw label
      if (labels[i]) {
        this.ctx.fillStyle = this.colors.text;
        this.ctx.font = '11px Inter, sans-serif';
        this.ctx.textAlign = 'center';
        this.ctx.fillText(labels[i], centerX, this.canvas.height - padding + 15);
      }
    });

    // Draw axes
    this.ctx.strokeStyle = this.colors.axis;
    this.ctx.lineWidth = 1;
    this.ctx.beginPath();
    this.ctx.moveTo(padding, padding);
    this.ctx.lineTo(padding, this.canvas.height - padding);
    this.ctx.lineTo(this.canvas.width - padding, this.canvas.height - padding);
    this.ctx.stroke();
  }

  // Draw a simple pie/donut chart
  drawDonutChart(data, options = {}) {
    const {
      padding = 40,
      innerRadius = 0.5,
      labels = []
    } = options;

    this.clear();

    const centerX = this.canvas.width / 2;
    const centerY = this.canvas.height / 2;
    const radius = Math.min(centerX, centerY) - padding;
    const innerR = radius * innerRadius;

    const total = data.reduce((sum, d) => sum + d.value, 0);
    let startAngle = -Math.PI / 2;

    const colors = ['#666666', '#888888', '#aaaaaa', '#cccccc', '#444444'];

    data.forEach((item, i) => {
      const sliceAngle = (item.value / total) * Math.PI * 2;
      const endAngle = startAngle + sliceAngle;

      this.ctx.fillStyle = colors[i % colors.length];
      this.ctx.beginPath();
      this.ctx.moveTo(centerX, centerY);
      this.ctx.arc(centerX, centerY, radius, startAngle, endAngle);
      this.ctx.closePath();
      this.ctx.fill();

      // Draw label
      if (labels[i]) {
        const midAngle = startAngle + sliceAngle / 2;
        const labelR = radius * 0.7;
        const labelX = centerX + Math.cos(midAngle) * labelR;
        const labelY = centerY + Math.sin(midAngle) * labelR;

        this.ctx.fillStyle = '#ffffff';
        this.ctx.font = '11px Inter, sans-serif';
        this.ctx.textAlign = 'center';
        this.ctx.textBaseline = 'middle';
        this.ctx.fillText(`${labels[i]}`, labelX, labelY);
        this.ctx.fillText(`${Math.round(item.value / total * 100)}%`, labelX, labelY + 12);
      }

      startAngle = endAngle;
    });

    // Cut out center for donut
    this.ctx.fillStyle = '#0a0a0a';
    this.ctx.beginPath();
    this.ctx.arc(centerX, centerY, innerR, 0, Math.PI * 2);
    this.ctx.fill();
  }
}
