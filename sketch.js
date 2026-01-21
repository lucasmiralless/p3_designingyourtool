// sketch.js
let shapes = [];
let moduleSize = 40;
let gridCols, gridRows;

let showGrid = true;
let deleteMode = false;

let cnv;

// UI elements (HTML)
let shapeSelect, modulesSlider, gridSizeSlider;
let shapeColorInput, bgColorInput;
let toggleGridBtn, deleteModeBtn, clearBtn;
let canvasW, canvasH, resizeBtn;
let saveBtn, saveTransparentBtn;

function setup() {
  cnv = createCanvas(400, 400);
  cnv.parent("canvas-holder");
  updateGridSize();

  // Grab UI
  shapeSelect = document.getElementById("shapeSelect");
  modulesSlider = document.getElementById("modulesSlider");
  gridSizeSlider = document.getElementById("gridSizeSlider");

  shapeColorInput = document.getElementById("shapeColor");
  bgColorInput = document.getElementById("bgColor");

  toggleGridBtn = document.getElementById("toggleGridBtn");
  deleteModeBtn = document.getElementById("deleteModeBtn");
  clearBtn = document.getElementById("clearBtn");

  canvasW = document.getElementById("canvasW");
  canvasH = document.getElementById("canvasH");
  resizeBtn = document.getElementById("resizeBtn");

  saveBtn = document.getElementById("saveBtn");
  saveTransparentBtn = document.getElementById("saveTransparentBtn");

  // Sync swatches (visual)
  syncColorSwatches();

  shapeColorInput.addEventListener("input", syncColorSwatches);
  bgColorInput.addEventListener("input", syncColorSwatches);

  gridSizeSlider.addEventListener("input", () => {
    moduleSize = parseInt(gridSizeSlider.value, 10);
    updateGridSize();
    shapes = []; // reset, como tu versión
  });

  toggleGridBtn.addEventListener("click", () => {
    showGrid = !showGrid;
  });

  deleteModeBtn.addEventListener("click", () => {
    deleteMode = !deleteMode;
    // pequeño feedback: borde del canvas cuando está activo
    deleteModeBtn.style.background = deleteMode ? "#f1f1f1" : "#fff";
  });

  clearBtn.addEventListener("click", () => (shapes = []));

  resizeBtn.addEventListener("click", () => {
    const w = parseInt(canvasW.value, 10);
    const h = parseInt(canvasH.value, 10);
    if (w > 0 && h > 0) {
      resizeCanvas(w, h);
      updateGridSize();
      shapes = [];
    }
  });

  saveBtn.addEventListener("click", () => saveCanvas("arte_celdas", "png"));
  saveTransparentBtn.addEventListener("click", saveTransparentPNG);
}

function draw() {
  background(bgColorInput.value);
  if (showGrid) drawGrid();
  drawShapes();
}

function drawShapes() {
  noStroke();
  for (let s of shapes) {
    fill(s.color);

    const w = s.w * moduleSize;
    const h = s.h * moduleSize;

    if (s.type === "circle") {
      ellipse(s.x + w / 2, s.y + h / 2, w, h);
    } else {
      rect(s.x, s.y, w, h);
    }
  }

  if (deleteMode) {
    noFill();
    stroke(0);
    strokeWeight(1);
    rect(0.5, 0.5, width - 1, height - 1);
  }
}

function drawGrid() {
  stroke(0, 70);
  strokeWeight(1);

  for (let x = 0; x <= width; x += moduleSize) line(x, 0, x, height);
  for (let y = 0; y <= height; y += moduleSize) line(0, y, width, y);
}

function mousePressed() {
  if (mouseX < 0 || mouseX >= width || mouseY < 0 || mouseY >= height) return;

  if (deleteMode) {
    deleteShapeAt(mouseX, mouseY);
    return;
  }

  const type = shapeSelect.value;
  const color = shapeColorInput.value;
  const modules = parseInt(modulesSlider.value, 10);

  const wCells = type === "rectangle" ? modules * 2 : modules;
  const hCells = modules;

  const gridX = floor(mouseX / moduleSize);
  const gridY = floor(mouseY / moduleSize);

  if (gridX + wCells > gridCols || gridY + hCells > gridRows) return;
  if (!isAreaFree(gridX, gridY, wCells, hCells)) return;

  shapes.push({
    type,
    color,
    gridX,
    gridY,
    w: wCells,
    h: hCells,
    x: gridX * moduleSize,
    y: gridY * moduleSize
  });
}

function isAreaFree(gridX, gridY, wCells, hCells) {
  for (let s of shapes) {
    if (
      gridX < s.gridX + s.w &&
      gridX + wCells > s.gridX &&
      gridY < s.gridY + s.h &&
      gridY + hCells > s.gridY
    ) return false;
  }
  return true;
}

function deleteShapeAt(px, py) {
  for (let i = shapes.length - 1; i >= 0; i--) {
    const s = shapes[i];
    const x = s.x;
    const y = s.y;
    const w = s.w * moduleSize;
    const h = s.h * moduleSize;

    if (px >= x && px <= x + w && py >= y && py <= y + h) {
      shapes.splice(i, 1);
      return;
    }
  }
}

function updateGridSize() {
  gridCols = floor(width / moduleSize);
  gridRows = floor(height / moduleSize);
}

function saveTransparentPNG() {
  const pg = createGraphics(width, height);
  pg.clear();
  // dibuja solo shapes
  for (let s of shapes) {
    pg.noStroke();
    pg.fill(s.color);
    const w = s.w * moduleSize;
    const h = s.h * moduleSize;
    if (s.type === "circle") {
      pg.ellipse(s.x + w / 2, s.y + h / 2, w, h);
    } else {
      pg.rect(s.x, s.y, w, h);
    }
  }
  save(pg, "arte_celdas_transparente.png");
}

function syncColorSwatches() {
  // actualiza los rectángulos de color (pill)
  const shapePill = shapeColorInput.closest(".color-pill");
  const bgPill = bgColorInput.closest(".color-pill");
  shapePill.querySelector(".color-pill__swatch").style.background = shapeColorInput.value;
  bgPill.querySelector(".color-pill__swatch").style.background = bgColorInput.value;
}
