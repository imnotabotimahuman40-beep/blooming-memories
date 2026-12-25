
const canvas = document.getElementById("art");
const ctx = canvas.getContext("2d");

const photoInput = document.getElementById("photo");
const createBtn = document.getElementById("create");

let flowers = [];
let particles = [];
let animationId;
let loadedImage = null;
let progress = 0;

function resizeCanvas() {
  const rect = canvas.getBoundingClientRect();

  canvas.width = rect.width * devicePixelRatio;
  canvas.height = rect.height * devicePixelRatio;

  ctx.setTransform(
    devicePixelRatio, 0, 0,
    devicePixelRatio, 0, 0
  );
}

resizeCanvas();
window.addEventListener("resize", () => {
  resizeCanvas();
  if (loadedImage) startBloom();
});

photoInput.addEventListener("change", (event) => {
  const file = event.target.files[0];

  if (!file) return;

  const image = new Image();

  image.onload = () => {
    loadedImage = image;
    startBloom();
    URL.revokeObjectURL(image.src);
  };

  image.src = URL.createObjectURL(file);
});

createBtn.addEventListener("click", () => {
  if (!loadedImage) {
    alert("Please choose your photo first 🌸");
    return;
  }

  startBloom();
});

function startBloom() {
  if (!loadedImage) return;

  cancelAnimationFrame(animationId);

  flowers = [];
  progress = 0;

  const width = canvas.clientWidth;
  const height = canvas.clientHeight;

  const sample = document.createElement("canvas");
  const sampleCtx = sample.getContext("2d");

  const cols = Math.max(35, Math.min(85, Math.floor(width / 7)));
  const rows = Math.floor(cols * height / width);

  sample.width = cols;
  sample.height = rows;

  const scale = Math.min(
    width / cols,
    height / rows
  );

  const drawWidth = cols * scale;
  const drawHeight = rows * scale;

  const imageRatio = loadedImage.width / loadedImage.height;
  const targetRatio = drawWidth / drawHeight;

  let sx = 0, sy = 0, sw = loadedImage.width, sh = loadedImage.height;

  if (imageRatio > targetRatio) {
    sw = loadedImage.height * targetRatio;
    sx = (loadedImage.width - sw) / 2;
  } else {
    sh = loadedImage.width / targetRatio;
    sy = (loadedImage.height - sh) / 2;
  }

  sampleCtx.drawImage(
    loadedImage, sx, sy, sw, sh,
    0, 0, cols, rows
  );

  const pixels = sampleCtx.getImageData(
    0, 0, cols, rows
  ).data;

  const offsetX = (width - drawWidth) / 2;
  const offsetY = (height - drawHeight) / 2;

  for (let y = 0; y < rows; y++) {
    for (let x = 0; x < cols; x++) {
      const i = (y * cols + x) * 4;

      if (pixels[i + 3] < 30) continue;

      const color = `rgb(
        ${pixels[i]},
        ${pixels[i + 1]},
        ${pixels[i + 2]}
      )`;

      flowers.push({
        x: Math.random() * width,
        y: Math.random() * height,
        tx: offsetX + x * scale,
        ty: offsetY + y * scale,
        color,
        size: scale * 0.42,
        delay: Math.random() * 0.45
      });
    }
  }

  particles = Array.from({ length: 45 }, () => ({
    x: Math.random() * width,
    y: Math.random() * height,
    size: Math.random() * 2 + 1,
    speed: Math.random() * 0.5 + 0.2
  }));

  animate();
}

function drawFlower(x, y, size, color) {
  ctx.save();
  ctx.translate(x, y);

  ctx.fillStyle = color;

  for (let j = 0; j < 5; j++) {
    ctx.rotate(Math.PI * 2 / 5);

    ctx.beginPath();
    ctx.ellipse(
      0, -size * 0.55,
      size * 0.35,
      size * 0.6,
      0, 0, Math.PI * 2
    );
    ctx.fill();
  }

  ctx.fillStyle = "#ffe7a8";
  ctx.beginPath();
  ctx.arc(0, 0, size * 0.22, 0, Math.PI * 2);
  ctx.fill();

  ctx.restore();
}

function drawParticles(width, height) {
  particles.forEach(p => {
    p.y -= p.speed;

    if (p.y < 0) {
      p.y = height;
      p.x = Math.random() * width;
    }

    ctx.beginPath();
    ctx.fillStyle = "rgba(255,210,235,0.7)";
    ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
    ctx.fill();
  });
}

function animate() {
  const width = canvas.clientWidth;
  const height = canvas.clientHeight;

  ctx.clearRect(0, 0, width, height);

  ctx.fillStyle = "#100b19";
  ctx.fillRect(0, 0, width, height);

  drawParticles(width, height);

  progress = Math.min(1, progress + 0.008);

  flowers.forEach(f => {
    const p = Math.max(
      0,
      Math.min(1, (progress - f.delay) / (1 - f.delay))
    );

    const ease = 1 - Math.pow(1 - p, 3);

    const x = f.x + (f.tx - f.x) * ease;
    const y = f.y + (f.ty - f.y) * ease;

    drawFlower(x, y, f.size, f.color);
  });

  animationId = requestAnimationFrame(animate);
}
