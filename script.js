const canvas = document.getElementById("scroll-canvas");
const context = canvas.getContext("2d");

// Constants
const frameCount = 210;
const currentFrame = index => (
  `frames/ezgif-frame-${index.toString().padStart(3, '0')}.jpg`
);

const state = { frameIndex: 0 };

// Preload images for smooth scrubbing
const images = [];
let loadedCount = 0;

for (let i = 1; i <= frameCount; i++) {
  const img = new Image();
  img.onload = () => {
      loadedCount++;
      // Render the very first frame once it's loaded
      if (i === 1) {
          render();
      }
  };
  img.src = currentFrame(i);
  images.push(img);
}

// Handle window resize
function resizeCanvas() {
    const dpr = window.devicePixelRatio || 1;
    canvas.width = window.innerWidth * dpr;
    canvas.height = window.innerHeight * dpr;
    canvas.style.width = window.innerWidth + 'px';
    canvas.style.height = window.innerHeight + 'px';
    
    // Enable high-quality image smoothing
    context.imageSmoothingEnabled = true;
    context.imageSmoothingQuality = 'high';
    
    render();
}
window.addEventListener('resize', resizeCanvas);

function render() {
    const img = images[state.frameIndex];
    if (!img || !img.complete) return;

    // Calculate scaling to cover the whole canvas (like object-fit: cover)
    const canvasRatio = canvas.width / canvas.height;
    const imgRatio = img.width / img.height;
    
    let drawWidth, drawHeight, offsetX, offsetY;

    if (canvasRatio > imgRatio) {
        // Canvas is wider than image
        drawWidth = canvas.width;
        drawHeight = canvas.width / imgRatio;
        offsetX = 0;
        offsetY = (canvas.height - drawHeight) / 2;
    } else {
        // Canvas is taller than image
        drawWidth = canvas.height * imgRatio;
        drawHeight = canvas.height;
        offsetX = (canvas.width - drawWidth) / 2;
        offsetY = 0;
    }

    // Clear previous drawing and draw new image
    context.clearRect(0, 0, canvas.width, canvas.height);
    context.drawImage(img, offsetX, offsetY, drawWidth, drawHeight);
}

// Set initial size
resizeCanvas();

// Scroll interaction
window.addEventListener('scroll', () => {  
  const scrollTop = document.documentElement.scrollTop;
  const maxScrollTop = document.documentElement.scrollHeight - window.innerHeight;
  const scrollFraction = scrollTop / maxScrollTop;
  
  const frameIndex = Math.min(
    frameCount - 1,
    Math.floor(scrollFraction * frameCount)
  );
  
  if (state.frameIndex !== frameIndex) {
      state.frameIndex = frameIndex;
      requestAnimationFrame(render);
  }
});
