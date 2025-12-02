const dropZone = document.getElementById("image-loader");
const galleryContainer = document.getElementById("gallery-container");

let draggedElement = null;
let placeholder = null;
let isDragging = false;
let startX = 0;
let startY = 0;
let initialX = 0;
let initialY = 0;

dropZone.addEventListener("drop", dropHandler);

window.addEventListener("drop", (e) => {
  if ([...e.dataTransfer.items].some((item) => item.kind === "file")) {
    e.preventDefault();
  }
});

dropZone.addEventListener("dragover", (e) => {
  const fileItems = [...e.dataTransfer.items].filter(
    (item) => item.kind === "file"
  );
  if (fileItems.length > 0) {
    e.preventDefault();
    if (fileItems.some((item) => item.type.startsWith("image/"))) {
      e.dataTransfer.dropEffect = "copy";
    } else {
      e.dataTransfer.dropEffect = "none";
    }
  }
});

window.addEventListener("dragover", (e) => {
  const fileItems = [...e.dataTransfer.items].filter(
    (item) => item.kind === "file"
  );
  if (fileItems.length > 0) {
    e.preventDefault();
    if (!dropZone.contains(e.target)) {
      e.dataTransfer.dropEffect = "none";
    }
  }
});

function displayImages(files) {
  for (const file of files) {
    if (file.type.startsWith("image/")) {
      createImageContainer(file);
    }
  }
}

function createImageContainer(file) {
  const container = document.createElement("div");
  container.className = "photo-container";
  
  const img = document.createElement("img");
  img.className = "a-photo";
  img.src = URL.createObjectURL(file);
  img.alt = file.name;
  
  img.onload = () => {
    URL.revokeObjectURL(img.src);
  };
  
  container.appendChild(img);
  galleryContainer.appendChild(container);
  
  setupDragForContainer(container);
}

function setupDragForContainer(container) {
  let mouseDown = false;
  
  container.addEventListener('mousedown', startDrag);
  container.addEventListener('touchstart', startDragTouch, { passive: false });
  
  function startDrag(e) {
    if (e.button !== 0) return;
    
    mouseDown = true;
    draggedElement = container;
    isDragging = true;
    
    const rect = container.getBoundingClientRect();
    startX = e.clientX;
    startY = e.clientY;
    initialX = rect.left;
    initialY = rect.top;
    
    createPlaceholder(rect);
    
    container.classList.add('dragging');
    container.style.position = 'fixed';
    container.style.zIndex = '1000';
    container.style.left = rect.left + 'px';
    container.style.top = rect.top + 'px';
    container.style.width = rect.width + 'px';
    container.style.height = rect.height + 'px';
    
    document.addEventListener('mousemove', onDragMove);
    document.addEventListener('mouseup', onDragEnd);
    
    e.preventDefault();
  }
  
  function startDragTouch(e) {
    if (e.touches.length !== 1) return;
    
    mouseDown = true;
    draggedElement = container;
    isDragging = true;
    
    const touch = e.touches[0];
    const rect = container.getBoundingClientRect();
    startX = touch.clientX;
    startY = touch.clientY;
    initialX = rect.left;
    initialY = rect.top;
    
    createPlaceholder(rect);
    
    container.classList.add('dragging');
    container.style.position = 'fixed';
    container.style.zIndex = '1000';
    container.style.left = rect.left + 'px';
    container.style.top = rect.top + 'px';
    container.style.width = rect.width + 'px';
    container.style.height = rect.height + 'px';
    
    document.addEventListener('touchmove', onDragMoveTouch, { passive: false });
    document.addEventListener('touchend', onDragEnd);
    
    e.preventDefault();
  }
  
  function createPlaceholder(rect) {
    placeholder = document.createElement('div');
    placeholder.className = 'photo-placeholder';
    placeholder.style.width = rect.width + 'px';
    placeholder.style.height = rect.height + 'px';
    
    const index = Array.from(galleryContainer.children).indexOf(container);
    if (index > -1) {
      galleryContainer.insertBefore(placeholder, galleryContainer.children[index]);
    }
  }
  
  function onDragMove(e) {
    if (!mouseDown || !draggedElement) return;
    
    const dx = e.clientX - startX;
    const dy = e.clientY - startY;
    
    draggedElement.style.left = (initialX + dx) + 'px';
    draggedElement.style.top = (initialY + dy) + 'px';
    
    updatePlaceholderPosition(e.clientX, e.clientY);
  }
  
  function onDragMoveTouch(e) {
    if (!mouseDown || !draggedElement || e.touches.length !== 1) return;
    
    const touch = e.touches[0];
    const dx = touch.clientX - startX;
    const dy = touch.clientY - startY;
    
    draggedElement.style.left = (initialX + dx) + 'px';
    draggedElement.style.top = (initialY + dy) + 'px';
    
    updatePlaceholderPosition(touch.clientX, touch.clientY);
    
    e.preventDefault();
  }
  
  function updatePlaceholderPosition(x, y) {
    if (!placeholder) return;
    
    const containers = Array.from(galleryContainer.querySelectorAll('.photo-container:not(.dragging)'));
    const galleryRect = galleryContainer.getBoundingClientRect();
    
    if (containers.length === 0) {
      galleryContainer.appendChild(placeholder);
      return;
    }
    
    let targetElement = null;
    let minDistance = Infinity;
    
    containers.forEach(container => {
      const rect = container.getBoundingClientRect();
      const centerX = rect.left + rect.width / 2;
      const centerY = rect.top + rect.height / 2;
      
      const distance = Math.sqrt(Math.pow(x - centerX, 2) + Math.pow(y - centerY, 2));
      
      if (distance < minDistance) {
        minDistance = distance;
        targetElement = container;
      }
    });
    
    if (targetElement) {
      const targetRect = targetElement.getBoundingClientRect();
      const insertBefore = y < targetRect.top + targetRect.height / 2;
      
      if (insertBefore) {
        galleryContainer.insertBefore(placeholder, targetElement);
      } else {
        if (targetElement.nextSibling) {
          galleryContainer.insertBefore(placeholder, targetElement.nextSibling);
        } else {
          galleryContainer.appendChild(placeholder);
        }
      }
    }
  }
  
  function onDragEnd() {
    if (!mouseDown || !draggedElement) return;
    
    mouseDown = false;
    isDragging = false;
    
    if (placeholder && placeholder.parentNode === galleryContainer) {
      galleryContainer.insertBefore(draggedElement, placeholder);
      galleryContainer.removeChild(placeholder);
    }
    
    draggedElement.classList.remove('dragging');
    draggedElement.style.position = '';
    draggedElement.style.left = '';
    draggedElement.style.top = '';
    draggedElement.style.zIndex = '';
    draggedElement.style.width = '';
    draggedElement.style.height = '';
    
    draggedElement = null;
    placeholder = null;
    
    document.removeEventListener('mousemove', onDragMove);
    document.removeEventListener('mouseup', onDragEnd);
    document.removeEventListener('touchmove', onDragMoveTouch);
    document.removeEventListener('touchend', onDragEnd);
  }
}

function dropHandler(ev) {
  ev.preventDefault();
  const files = [...ev.dataTransfer.items]
    .map((item) => item.getAsFile())
    .filter((file) => file);
  displayImages(files);
}

dropZone.addEventListener('click', () => {
  const input = document.createElement('input');
  input.type = 'file';
  input.accept = 'image/*';
  input.multiple = true;
  
  input.onchange = (e) => {
    const files = Array.from(e.target.files);
    displayImages(files);
  };
  
  input.click();
});

dropZone.style.cursor = 'pointer';