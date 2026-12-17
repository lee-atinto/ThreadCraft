const appBase = new URL("./", document.currentScript.src);

document.addEventListener("DOMContentLoaded", async () => {
    const appUrl = path => new URL(path.replace(/^\/+/, ""), appBase).toString();
    const authResumeStorageKey = "threadcraft.auth.resume";
    const isCustomerPage = document.body.classList.contains("customer-page");
    let currentUser = null;
    let persistDesignForAuthentication = null;
    try {
        const response = await fetch(appUrl("/api/me"), { credentials: "same-origin" });
        if (response.status === 401) {
            if (isCustomerPage) {
                window.location.replace(appUrl("Auth%20index/login.html"));
                return;
            }
        } else if (!response.ok) {
            const saveStatus = document.getElementById("save-status");
            if (saveStatus) saveStatus.textContent = "The server is unavailable. Please try again later.";
        } else {
            currentUser = await response.json();
        }
    } catch {
        const saveStatus = document.getElementById("save-status");
        if (saveStatus) saveStatus.textContent = "The server is unavailable. Please try again later.";
    }
    const requestApi = async (endpoint, options = {}) => {
        let response;
        try {
            response = await fetch(appUrl(endpoint), { credentials: "same-origin", ...options });
        } catch {
            throw new Error("The server is unavailable. Please try again later.");
        }

        let result = {};
        if (response.status !== 204) {
            try {
                result = await response.json();
            } catch {
                throw new Error("The server returned an invalid response.");
            }
        }
        if (response.status === 401) {
            if (persistDesignForAuthentication) persistDesignForAuthentication(endpoint, options);
            window.location.replace(appUrl("Auth%20index/login.html"));
            throw new Error("Please log in to continue.");
        }
        if (!response.ok) {
            throw new Error(result.error || "The request could not be completed.");
        }
        return result;
    };

    const catalogView = document.getElementById("product-catalog");
    const customizationStudio = document.getElementById("customization-studio");
    const selectButtons = document.querySelectorAll(".select-product-btn");
    const backButton = document.getElementById("back-to-catalog");
    const garmentContainer = document.getElementById("garment-container") || document.querySelector(".studio-preview-area");

    let modelViewer = document.getElementById("garment-3d-model");
    if (!modelViewer && garmentContainer) {
        modelViewer = document.createElement("model-viewer");
        modelViewer.id = "garment-3d-model";
        modelViewer.setAttribute("camera-controls", "");
        modelViewer.setAttribute("auto-rotate", "");
        modelViewer.setAttribute("interaction-prompt", "auto");
        modelViewer.style.width = "100%";
        modelViewer.style.height = "100%";
        modelViewer.style.minHeight = "400px";
        modelViewer.style.backgroundColor = "transparent";
        garmentContainer.appendChild(modelViewer);
    }
    if (modelViewer) {
        modelViewer.setAttribute("camera-controls", "");
        Array.from(modelViewer.querySelectorAll(".design-hotspot")).forEach(node => node.remove());
    }

    const oldOverlay = document.getElementById("model-overlay-container");
    if (oldOverlay) oldOverlay.remove();

    let garment2dPreview = document.getElementById("garment-2d-preview");
    if (!garment2dPreview && garmentContainer) {
        garment2dPreview = document.createElement("img");
        garment2dPreview.id = "garment-2d-preview";
        garment2dPreview.alt = "2D garment preview";
        garment2dPreview.hidden = true;
        garmentContainer.insertBefore(garment2dPreview, modelViewer || null);
    }

    const currentPriceElem = document.getElementById("current-price");
    const basePriceElem = document.getElementById("base-price");
    const sizePriceElem = document.getElementById("size-price");
    const colorPriceElem = document.getElementById("color-price");
    const textPriceElem = document.getElementById("text-price");
    const graphicPriceElem = document.getElementById("graphic-price");
    const totalPriceElem = document.getElementById("total-price");

    let summaryApparel = document.getElementById("summary-apparel");
    let summarySize = document.getElementById("summary-size");
    let summaryColor = document.getElementById("summary-color");
    let summaryText = document.getElementById("summary-text");
    let summaryGraphic = document.getElementById("summary-graphic");
    let summaryPrice = document.getElementById("summary-price");
    let summaryPosition = document.getElementById("summary-position");
    let summaryGraphicPosition = document.getElementById("summary-graphic-position");
    let summaryDrawing = document.getElementById("summary-drawing");

    const rotateBtn = document.getElementById("rotate-btn");
    const view2dBtn = document.getElementById("view-2d-btn");
    const view3dBtn = document.getElementById("view-3d-btn");
    const previewHint = document.getElementById("preview-hint");
    const saveStatusElem = document.getElementById("save-status");
    const clearSaveStatus = () => {
        if (!saveStatusElem) return;
        saveStatusElem.textContent = "";
        saveStatusElem.removeAttribute("data-state");
    };

    const sizeButtons = document.querySelectorAll(".size-card-btn");
    const colorButtons = document.querySelectorAll(".color-option");
    const graphicButtons = document.querySelectorAll(".graphic-option");
    const customTextInput = document.getElementById("custom-text");
    const customTextBackInput = document.getElementById("custom-text-back");
    const customTextCounter = document.getElementById("custom-text-counter");
    const customTextBackCounter = document.getElementById("custom-text-back-counter");
    const textColorInput = document.getElementById("text-color");
    const textSizeInput = document.getElementById("text-size");
    const textSizeValue = document.getElementById("text-size-value");
    const textPositionSelect = document.getElementById("text-position");
    const backTextPositionSelect = document.getElementById("back-text-position");
    const graphicPositionSelect = document.getElementById("graphic-position");
    const removeGraphicBtn = document.getElementById("remove-graphic");

    const drawingCanvas = document.getElementById("drawing-canvas");
    const drawingCtx = drawingCanvas ? drawingCanvas.getContext("2d") : null;
    const brushSizeInput = document.getElementById("brush-size");
    const brushSizeValue = document.getElementById("brush-size-value");
    const clearDrawingBtn = document.getElementById("clear-drawing");
    const undoDrawingBtn = document.getElementById("undo-drawing");
    const setSelection = (buttons, selected) => buttons.forEach(button => {
        const isSelected = button === selected;
        button.classList.toggle("active", isSelected);
        button.setAttribute("aria-pressed", String(isSelected));
    });
    const updateTextCounter = () => {
        if (customTextInput && customTextCounter) {
            customTextCounter.textContent = `${customTextInput.value.length} / ${customTextInput.maxLength} characters`;
        }
        if (customTextBackInput && customTextBackCounter) {
            customTextBackCounter.textContent = `${customTextBackInput.value.length} / ${customTextBackInput.maxLength} characters`;
        }
    };
    const updateBrushSizeValue = () => {
        if (brushSizeInput && brushSizeValue) brushSizeValue.textContent = `${brushSizeInput.value} px`;
    };

    const hiddenAssetGraphic = new Image();
    hiddenAssetGraphic.crossOrigin = "anonymous";
    const hiddenAssetPicture = new Image();
    hiddenAssetPicture.crossOrigin = "anonymous";

    let customization2DCanvas = document.getElementById("customization-2d-overlay");
    if (!customization2DCanvas && garmentContainer) {
        customization2DCanvas = document.createElement("canvas");
        customization2DCanvas.id = "customization-2d-overlay";
        customization2DCanvas.setAttribute("role", "img");
        garmentContainer.appendChild(customization2DCanvas);
    }
    const customizationArtworkCanvas = document.createElement("canvas");

    const reportRenderingError = reason => {
        if (!currentUser) return;
        requestApi("/api/logs", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ category: "RENDERING", reason })
        }).catch(error => console.error("Could not report rendering error:", error));
    };
    if (modelViewer) {
        modelViewer.addEventListener("error", () => reportRenderingError("The 3D apparel preview failed to load."));
    }
    if (garment2dPreview) {
        garment2dPreview.addEventListener("error", () => reportRenderingError("The 2D apparel preview failed to load."));
    }

    const customPictureInput = document.getElementById("custom-picture-input");
    const uploadCustomPictureBtn = document.getElementById("upload-custom-picture");
    const removeCustomPictureBtn = document.getElementById("remove-custom-picture");
    const customPictureError = document.getElementById("custom-picture-error");
    const customPictureNotice = document.getElementById("custom-picture-notice");
    const customPictureProgress = document.getElementById("custom-picture-progress");
    const customPictureProgressBar = document.getElementById("custom-picture-progress-bar");
    const customPictureProgressLabel = document.getElementById("custom-picture-progress-label");

    const saveDesignBtn = document.getElementById("save-design");
    const loadDesignBtn = document.getElementById("load-design");
    const resetDesignBtn = document.getElementById("reset-design");

    let savedPanel = document.getElementById("saved-panel") || document.getElementById("saved-designs-panel");
    let savedList = document.getElementById("saved-list") || document.getElementById("saved-designs-list");
    let closeSavedBtn = document.getElementById("close-saved") || document.getElementById("close-saved-panel");
    const cartBtn = document.getElementById("cart-btn") || document.querySelector(".cart-btn");
    const logoutBtn = document.getElementById("logout-btn") || document.querySelector(".logout-btn");

    let designHistory = [];
    let drawingHistory = [];
    let isDrawing = false;

    const isCanvasBlank = (canvas) => {
        if (!canvas || !canvas.width || !canvas.height) return true;
        const blank = document.createElement("canvas");
        blank.width = canvas.width;
        blank.height = canvas.height;
        return canvas.toDataURL() === blank.toDataURL();
    };

    const saveDrawingState = () => {
        if (!drawingCanvas || !drawingCtx) return;
        if (drawingHistory.length > 20) drawingHistory.shift();
        drawingHistory.push(drawingCtx.getImageData(0, 0, drawingCanvas.width, drawingCanvas.height));
    };

    const syncDrawingToOverlay = () => {
        if (!drawingCanvas) return;
        const isEmpty = isCanvasBlank(drawingCanvas);
        render2DCustomization();
        schedule3DTextureBake();
        if (summaryDrawing) summaryDrawing.textContent = isEmpty ? "None" : "Included";
    };

    if (drawingCanvas && drawingCtx) {
        drawingCanvas.width = 350;
        drawingCanvas.height = 200;
        drawingCtx.lineCap = "round";
        drawingCtx.lineJoin = "round";
        saveDrawingState();

        let keyboardDrawPosition = { x: drawingCanvas.width / 2, y: drawingCanvas.height / 2 };

        const getPos = (e) => {
            const rect = drawingCanvas.getBoundingClientRect();
            const scaleX = rect.width ? drawingCanvas.width / rect.width : 1;
            const scaleY = rect.height ? drawingCanvas.height / rect.height : 1;
            return {
                x: (e.clientX - rect.left) * scaleX,
                y: (e.clientY - rect.top) * scaleY
            };
        };

        const startDraw = (e) => {
            e.preventDefault();
            isDrawing = true;
            const pos = getPos(e);
            drawingCtx.beginPath();
            drawingCtx.moveTo(pos.x, pos.y);
            if (drawingCanvas.setPointerCapture) drawingCanvas.setPointerCapture(e.pointerId);
        };

        const draw = (e) => {
            if (!isDrawing) return;
            e.preventDefault();
            const pos = getPos(e);
            drawingCtx.lineWidth = brushSizeInput ? brushSizeInput.value : 5;
            drawingCtx.strokeStyle = "#1E232A";
            drawingCtx.lineTo(pos.x, pos.y);
            drawingCtx.stroke();
        };

        const stopDraw = () => {
            if (isDrawing) {
                isDrawing = false;
                saveDrawingState();
                syncDrawingToOverlay();
            }
        };

        drawingCanvas.addEventListener("pointerdown", startDraw);
        drawingCanvas.addEventListener("pointermove", draw);
        drawingCanvas.addEventListener("pointerup", stopDraw);
        drawingCanvas.addEventListener("pointercancel", stopDraw);
        drawingCanvas.addEventListener("lostpointercapture", stopDraw);
        drawingCanvas.addEventListener("keydown", event => {
            const movement = {
                ArrowUp: { x: 0, y: -1 },
                ArrowDown: { x: 0, y: 1 },
                ArrowLeft: { x: -1, y: 0 },
                ArrowRight: { x: 1, y: 0 }
            }[event.key];
            if (!movement) return;

            event.preventDefault();
            const step = event.shiftKey ? 20 : 10;
            const next = {
                x: Math.max(0, Math.min(drawingCanvas.width, keyboardDrawPosition.x + movement.x * step)),
                y: Math.max(0, Math.min(drawingCanvas.height, keyboardDrawPosition.y + movement.y * step))
            };
            drawingCtx.beginPath();
            drawingCtx.moveTo(keyboardDrawPosition.x, keyboardDrawPosition.y);
            drawingCtx.lineTo(next.x, next.y);
            drawingCtx.lineWidth = brushSizeInput ? Number(brushSizeInput.value) : 5;
            drawingCtx.strokeStyle = "#1E232A";
            drawingCtx.stroke();
            keyboardDrawPosition = next;
            saveDrawingState();
            syncDrawingToOverlay();
        });

        if (clearDrawingBtn) {
            clearDrawingBtn.addEventListener("click", () => {
                drawingCtx.clearRect(0, 0, drawingCanvas.width, drawingCanvas.height);
                keyboardDrawPosition = { x: drawingCanvas.width / 2, y: drawingCanvas.height / 2 };
                saveDrawingState();
                syncDrawingToOverlay();
            });
        }

        if (undoDrawingBtn) {
            undoDrawingBtn.addEventListener("click", () => {
                if (drawingHistory.length > 1) {
                    drawingHistory.pop();
                    const prevImage = drawingHistory[drawingHistory.length - 1];
                    drawingCtx.putImageData(prevImage, 0, 0);
                } else if (drawingHistory.length === 1) {
                    drawingCtx.clearRect(0, 0, drawingCanvas.width, drawingCanvas.height);
                    saveDrawingState();
                }
                syncDrawingToOverlay();
            });
        }
    }
    if (brushSizeInput) {
        brushSizeInput.addEventListener("input", updateBrushSizeValue);
        updateBrushSizeValue();
    }

    const prices = { tshirt: 350.00, hoodie: 650.00 };
    const sizePrices = { S: 0.00, M: 15.00, L: 25.00, XL: 30.00, "2XL": 50.00 };
    const colorPrices = {
        white: 0.00, black: 0.00, red: 15.00, blue: 15.00, green: 15.00,
        yellow: 20.00, purple: 20.00, pink: 15.00, orange: 15.00,
        navy: 15.00, gray: 15.00, brown: 15.00, beige: 15.00
    };

    const modelPaths = {
        tshirt: "3d model t-shirt/base_basic_shaded.glb",
        hoodie: "3d model hoodie/base_basic_shaded.glb"
    };
    let hasLoaded3DModel = false;
    const defaultElementPositions = {
        graphic: { x: 0.5, y: 0.42 },
        text: { x: 0.5, y: 0.48 },
        textBack: { x: 0.5, y: 0.48 },
        picture: { x: 0.5, y: 0.54 },
        drawing: { x: 0.5, y: 0.60 }
    };
    const getElementPosition = elementId => {
        if (!currentCustomization.elementPositions || typeof currentCustomization.elementPositions !== "object"
            || Array.isArray(currentCustomization.elementPositions)) {
            currentCustomization.elementPositions = {};
        }
        const saved = currentCustomization.elementPositions && currentCustomization.elementPositions[elementId];
        const fallback = defaultElementPositions[elementId] || { x: 0.5, y: 0.5 };
        const placement = elementId === "textBack" ? currentCustomization.backPosition
            : elementId === "graphic" ? currentCustomization.graphicPosition
                : elementId === "text" ? currentCustomization.position : "center";
        const positionShift = placement === "top" ? -0.07 : placement === "bottom" ? 0.07 : 0;
        const x = saved && Number.isFinite(saved.x) ? saved.x : fallback.x;
        const y = saved && Number.isFinite(saved.y) ? saved.y : fallback.y + positionShift;
        currentCustomization.elementPositions[elementId] = {
            x: Math.max(0.05, Math.min(0.95, x)),
            y: Math.max(0.12, Math.min(0.88, y))
        };
        return currentCustomization.elementPositions[elementId];
    };

    const baked3DCanvas = document.createElement("canvas");
    baked3DCanvas.width = 2048;
    baked3DCanvas.height = 2048;
    const baked3DCtx = baked3DCanvas.getContext("2d");
    baked3DCtx.imageSmoothingEnabled = true;
    baked3DCtx.imageSmoothingQuality = "high";
    const original3DBaseTextures = new Map();
    let current3DBakedTexture = null;
    let bakeInFlight = false;
    let bakeRequestedAgain = false;

    const getGarmentSwatchHex = colorKey => {
        const map = {
            white: "#F8FAFC",
            black: "#1E232A",
            red: "#B91C1C",
            blue: "#1D4ED8",
            green: "#15803D",
            yellow: "#EAB308",
            purple: "#7E22CE",
            pink: "#EC4899",
            orange: "#EA580C",
            navy: "#1E3A8A",
            gray: "#64748B",
            brown: "#78350F",
            beige: "#D6C7B2"
        };
        return map[colorKey] || "#F8FAFC";
    };

    const drawDirectBakedTexture = async () => {
        if (!modelViewer || !hasLoaded3DModel) return;
        const model = modelViewer.model;
        if (!model || !Array.isArray(model.materials) || !model.materials.length) return;

        const w = baked3DCanvas.width;
        const h = baked3DCanvas.height;
        baked3DCtx.clearRect(0, 0, w, h);

        const targetMaterial = model.materials[0];
        const pbr = targetMaterial.pbrMetallicRoughness;
        if (!pbr || !pbr.baseColorTexture) return;

        const modelKey = `${currentProductType}|${modelViewer.getAttribute("src")}`;
        let baseImgCanvas = original3DBaseTextures.get(modelKey);
        if (!baseImgCanvas) {
            const rawTex = pbr.baseColorTexture.texture;
            const rawEl = rawTex && rawTex.source && rawTex.source.element;
            if (rawEl && rawEl.width && rawEl.height) {
                baseImgCanvas = document.createElement("canvas");
                baseImgCanvas.width = w;
                baseImgCanvas.height = h;
                const bCtx = baseImgCanvas.getContext("2d");
                bCtx.drawImage(rawEl, 0, 0, w, h);
                original3DBaseTextures.set(modelKey, baseImgCanvas);
            }
        }

        if (baseImgCanvas) {
            baked3DCtx.save();
            baked3DCtx.filter = colorFiltersMap[currentColor] || "none";
            baked3DCtx.drawImage(baseImgCanvas, 0, 0, w, h);
            baked3DCtx.restore();
        } else {
            baked3DCtx.fillStyle = getGarmentSwatchHex(currentColor);
            baked3DCtx.fillRect(0, 0, w, h);
        }

        const isDark = currentColor === "black" || currentColor === "navy";
        const frontText = (currentCustomization.text || "").trim();
        const backText = (currentCustomization.backText || "").trim();

        const frontCenterUV = { x: w * 0.5, y: h * 0.44 };
        const backCenterUV = { x: w * 0.5, y: h * 0.78 };

        const mapOffset = elementId => {
            const pos = getElementPosition(elementId);
            return { dx: (pos.x - 0.5) * w * 0.48, dy: (pos.y - 0.5) * h * 0.42 };
        };

        if (currentCustomization.graphic && hiddenAssetGraphic.complete && hiddenAssetGraphic.naturalWidth) {
            const offset = mapOffset("graphic");
            const maxW = w * 0.16;
            const maxH = h * 0.16;
            const scale = Math.min(maxW / hiddenAssetGraphic.naturalWidth, maxH / hiddenAssetGraphic.naturalHeight);
            const dw = hiddenAssetGraphic.naturalWidth * scale;
            const dh = hiddenAssetGraphic.naturalHeight * scale;
            baked3DCtx.drawImage(
                hiddenAssetGraphic,
                frontCenterUV.x + offset.dx - dw / 2,
                frontCenterUV.y + offset.dy - dh / 2,
                dw,
                dh
            );
        }

        if (frontText) {
            const offset = mapOffset("text");
            const fontSize = Math.max(30, Number(currentCustomization.textSize || 28) * (w / 360));
            baked3DCtx.save();
            baked3DCtx.font = `bold ${fontSize}px "Plus Jakarta Sans", sans-serif`;
            baked3DCtx.textAlign = "center";
            baked3DCtx.textBaseline = "middle";
            baked3DCtx.strokeStyle = isDark ? "rgba(15,23,42,0.85)" : "rgba(255,255,255,0.9)";
            baked3DCtx.lineWidth = Math.max(2, fontSize * 0.08);
            baked3DCtx.strokeText(frontText, frontCenterUV.x + offset.dx, frontCenterUV.y + offset.dy, w * 0.34);
            baked3DCtx.fillStyle = currentCustomization.textColor || "#1e232a";
            baked3DCtx.fillText(frontText, frontCenterUV.x + offset.dx, frontCenterUV.y + offset.dy, w * 0.34);
            baked3DCtx.restore();
        }

        if (backText) {
            const offset = mapOffset("textBack");
            const fontSize = Math.max(30, Number(currentCustomization.textSize || 28) * (w / 360));
            baked3DCtx.save();
            baked3DCtx.font = `bold ${fontSize}px "Plus Jakarta Sans", sans-serif`;
            baked3DCtx.textAlign = "center";
            baked3DCtx.textBaseline = "middle";
            baked3DCtx.strokeStyle = isDark ? "rgba(15,23,42,0.85)" : "rgba(255,255,255,0.9)";
            baked3DCtx.lineWidth = Math.max(2, fontSize * 0.08);
            baked3DCtx.strokeText(backText, backCenterUV.x + offset.dx, backCenterUV.y + offset.dy, w * 0.34);
            baked3DCtx.fillStyle = currentCustomization.textColor || "#1e232a";
            baked3DCtx.fillText(backText, backCenterUV.x + offset.dx, backCenterUV.y + offset.dy, w * 0.34);
            baked3DCtx.restore();
        }

        const picSrc = currentCustomization.customPicture && currentCustomization.customPicture.src;
        if (picSrc && hiddenAssetPicture.complete && hiddenAssetPicture.naturalWidth) {
            const offset = mapOffset("picture");
            const maxW = w * 0.16;
            const maxH = h * 0.16;
            const scale = Math.min(maxW / hiddenAssetPicture.naturalWidth, maxH / hiddenAssetPicture.naturalHeight);
            const dw = hiddenAssetPicture.naturalWidth * scale;
            const dh = hiddenAssetPicture.naturalHeight * scale;
            baked3DCtx.drawImage(
                hiddenAssetPicture,
                frontCenterUV.x + offset.dx - dw / 2,
                frontCenterUV.y + offset.dy - dh / 2,
                dw,
                dh
            );
        }

        const dBounds = getDrawingBounds();
        if (dBounds && drawingCanvas && !isCanvasBlank(drawingCanvas)) {
            const offset = mapOffset("drawing");
            const maxW = w * 0.18;
            const maxH = h * 0.15;
            const scale = Math.min(maxW / dBounds.width, maxH / dBounds.height);
            const dw = dBounds.width * scale;
            const dh = dBounds.height * scale;
            if (isDark) {
                const temp = document.createElement("canvas");
                temp.width = dBounds.width;
                temp.height = dBounds.height;
                const tCtx = temp.getContext("2d");
                tCtx.drawImage(drawingCanvas, dBounds.x, dBounds.y, dBounds.width, dBounds.height, 0, 0, dBounds.width, dBounds.height);
                tCtx.globalCompositeOperation = "source-in";
                tCtx.fillStyle = "#F8FAFC";
                tCtx.fillRect(0, 0, temp.width, temp.height);
                baked3DCtx.drawImage(temp, frontCenterUV.x + offset.dx - dw / 2, frontCenterUV.y + offset.dy - dh / 2, dw, dh);
            } else {
                baked3DCtx.drawImage(
                    drawingCanvas,
                    dBounds.x,
                    dBounds.y,
                    dBounds.width,
                    dBounds.height,
                    frontCenterUV.x + offset.dx - dw / 2,
                    frontCenterUV.y + offset.dy - dh / 2,
                    dw,
                    dh
                );
            }
        }

        if (typeof modelViewer.createTexture === "function") {
            const nextTex = await modelViewer.createTexture(baked3DCanvas.toDataURL("image/png"));
            if (nextTex) {
                pbr.baseColorTexture.setTexture(nextTex);
                if (current3DBakedTexture && typeof current3DBakedTexture.dispose === "function") {
                    current3DBakedTexture.dispose();
                }
                current3DBakedTexture = nextTex;
            }
        }
    };

    const schedule3DTextureBake = () => {
        if (!modelViewer || !hasLoaded3DModel) return;
        if (bakeInFlight) {
            bakeRequestedAgain = true;
            return;
        }
        bakeInFlight = true;
        drawDirectBakedTexture()
            .catch(err => console.error("3D bake error:", err))
            .finally(() => {
                bakeInFlight = false;
                if (bakeRequestedAgain) {
                    bakeRequestedAgain = false;
                    requestAnimationFrame(schedule3DTextureBake);
                }
            });
    };

    if (modelViewer) {
        modelViewer.addEventListener("load", () => {
            hasLoaded3DModel = true;
            Array.from(modelViewer.querySelectorAll(".design-hotspot")).forEach(node => node.remove());
            schedule3DTextureBake();
        });
    }

    let currentProductType = "tshirt";
    let currentSize = "S";
    let currentColor = "white";
    let currentCustomization = {
        text: "",
        position: "center",
        backText: "",
        backPosition: "center",
        graphicPosition: "center",
        graphic: "",
        graphicSrc: "",
        customPicture: null,
        textColor: "#1e232a",
        textSize: 28,
        elementPositions: {},
        surfacePositions: {}
    };
    let customizationRevision = 0;
    let is3DView = true;
    const directions2D = ["north", "north-east", "east", "south-east", "south", "south-west", "west", "north-west"];
    const frontFacingDirections = new Set(["south", "south-east", "south-west"]);
    const backFacingDirections = new Set(["north", "north-east", "north-west"]);
    let current2DDirectionIndex = directions2D.indexOf("south");

    const colorFiltersMap = {
        white: "brightness(1) saturate(1)",
        black: "brightness(0.25) grayscale(100%)",
        red: "brightness(0.25) sepia(1) hue-rotate(310deg) saturate(7)",
        blue: "brightness(0.25) sepia(1) hue-rotate(170deg) saturate(6)",
        green: "brightness(0.25) sepia(1) hue-rotate(75deg) saturate(6)",
        yellow: "brightness(0.25) sepia(1) hue-rotate(10deg) saturate(7)",
        purple: "brightness(0.25) sepia(1) hue-rotate(240deg) saturate(6)",
        pink: "brightness(0.35) sepia(1) hue-rotate(285deg) saturate(5)",
        orange: "brightness(0.35) sepia(1) hue-rotate(345deg) saturate(6)",
        navy: "brightness(0.16) sepia(1) hue-rotate(175deg) saturate(8)",
        gray: "brightness(0.55) grayscale(100%)",
        brown: "brightness(0.25) sepia(1) hue-rotate(345deg) saturate(3)",
        beige: "brightness(0.72) sepia(0.55) saturate(1.7)"
    };

    if (garment2dPreview) {
        garment2dPreview.style.cssText = [
            "position:absolute",
            "inset:0",
            "width:100%",
            "height:100%",
            "object-fit:contain",
            "pointer-events:none",
            "z-index:5"
        ].join(";");
    }

    if (customization2DCanvas) {
        customization2DCanvas.setAttribute("role", "img");
        customization2DCanvas.style.cssText = [
            "position:absolute",
            "inset:0",
            "width:100%",
            "height:100%",
            "object-fit:contain",
            "pointer-events:auto",
            "cursor:grab",
            "z-index:6"
        ].join(";");
    }

    const getDrawingBounds = () => {
        if (!drawingCanvas || !drawingCtx) return null;
        const pixels = drawingCtx.getImageData(0, 0, drawingCanvas.width, drawingCanvas.height).data;
        let minX = drawingCanvas.width;
        let minY = drawingCanvas.height;
        let maxX = -1;
        let maxY = -1;
        for (let y = 0; y < drawingCanvas.height; y++) {
            for (let x = 0; x < drawingCanvas.width; x++) {
                if (pixels[(y * drawingCanvas.width + x) * 4 + 3] === 0) continue;
                minX = Math.min(minX, x);
                minY = Math.min(minY, y);
                maxX = Math.max(maxX, x);
                maxY = Math.max(maxY, y);
            }
        }
        return maxX < minX ? null : { x: minX, y: minY, width: maxX - minX + 1, height: maxY - minY + 1 };
    };

    const printAreaLayouts = {
        "south": {
            tshirt: { offsetX: 0, scaleX: 1, centerY: 0.48 },
            hoodie: { offsetX: 0, scaleX: 1, centerY: 0.51 }
        },
        "south-east": {
            tshirt: { offsetX: 0.015, scaleX: 0.95, centerY: 0.48 },
            hoodie: { offsetX: 0.015, scaleX: 0.95, centerY: 0.51 }
        },
        "south-west": {
            tshirt: { offsetX: -0.015, scaleX: 0.95, centerY: 0.48 },
            hoodie: { offsetX: -0.015, scaleX: 0.95, centerY: 0.51 }
        },
        "north": {
            tshirt: { offsetX: 0, scaleX: 1, centerY: 0.48 },
            hoodie: { offsetX: 0, scaleX: 1, centerY: 0.51 }
        },
        "north-east": {
            tshirt: { offsetX: 0.015, scaleX: 0.95, centerY: 0.48 },
            hoodie: { offsetX: 0.015, scaleX: 0.95, centerY: 0.51 }
        },
        "north-west": {
            tshirt: { offsetX: -0.015, scaleX: 0.95, centerY: 0.48 },
            hoodie: { offsetX: -0.015, scaleX: 0.95, centerY: 0.51 }
        },
        "east": {
            tshirt: { offsetX: 0, scaleX: 0.2, centerY: 0.48 },
            hoodie: { offsetX: 0, scaleX: 0.2, centerY: 0.51 }
        },
        "west": {
            tshirt: { offsetX: 0, scaleX: 0.2, centerY: 0.48 },
            hoodie: { offsetX: 0, scaleX: 0.2, centerY: 0.51 }
        }
    };

    let renderedElementBounds = [];
    const render2DCustomization = () => {
        if (!garment2dPreview || !customization2DCanvas) return;
        if (!garment2dPreview.complete || !garment2dPreview.naturalWidth) return;

        const width = garment2dPreview.naturalWidth;
        const height = garment2dPreview.naturalHeight;
        if (customization2DCanvas.width !== width || customization2DCanvas.height !== height) {
            customization2DCanvas.width = width;
            customization2DCanvas.height = height;
        }

        const outputContext = customization2DCanvas.getContext("2d");
        outputContext.clearRect(0, 0, width, height);
        outputContext.save();
        outputContext.filter = colorFiltersMap[currentColor] || "none";
        outputContext.drawImage(garment2dPreview, 0, 0, width, height);
        outputContext.restore();

        const direction = directions2D[current2DDirectionIndex];
        const angleConfig = printAreaLayouts[direction];
        if (!angleConfig) return;

        const garmentKey = currentProductType === "hoodie" ? "hoodie" : "tshirt";
        const layout = angleConfig[garmentKey];

        if (customizationArtworkCanvas.width !== width || customizationArtworkCanvas.height !== height) {
            customizationArtworkCanvas.width = width;
            customizationArtworkCanvas.height = height;
        }
        const context = customizationArtworkCanvas.getContext("2d");
        context.clearRect(0, 0, width, height);

        const items = [];
        if (currentCustomization.graphic && hiddenAssetGraphic.complete && hiddenAssetGraphic.naturalWidth) {
            items.push({ id: "graphic", image: hiddenAssetGraphic, maxWidth: width * 0.16, maxHeight: height * 0.10 });
        }
        const frontText = (currentCustomization.text || "").trim();
        const backText = (currentCustomization.backText || "").trim();
        if (frontText && frontFacingDirections.has(direction)) {
            items.push({ id: "text", text: frontText });
        }
        if (backText && backFacingDirections.has(direction)) {
            items.push({ id: "textBack", text: backText });
        }
        const pictureSrc = currentCustomization.customPicture && currentCustomization.customPicture.src;
        if (pictureSrc && hiddenAssetPicture.complete && hiddenAssetPicture.naturalWidth) {
            items.push({ id: "picture", image: hiddenAssetPicture, maxWidth: width * 0.16, maxHeight: height * 0.10 });
        }
        const drawingBounds = getDrawingBounds();
        if (drawingBounds && drawingCanvas && !isCanvasBlank(drawingCanvas)) {
            items.push({ id: "drawing", image: drawingCanvas, sourceRect: drawingBounds, maxWidth: width * 0.18, maxHeight: height * 0.10 });
        }

        renderedElementBounds = [];
        const isDarkGarment = currentColor === "black";
        items.forEach(item => {
            const placement = item.id === "textBack" ? currentCustomization.backPosition
                : item.id === "text" ? currentCustomization.position
                    : item.id === "graphic" ? currentCustomization.graphicPosition : "center";
            const positionShift = placement === "top" ? -0.07 : placement === "bottom" ? 0.07 : 0;
            const defaultOffset = item.id === "graphic" ? -0.06
                : item.id === "picture" ? 0.06 : item.id === "drawing" ? 0.12 : 0;
            const fallback = {
                x: 0.5 + layout.offsetX,
                y: layout.centerY + positionShift + defaultOffset
            };
            const savedPosition = currentCustomization.elementPositions
                && currentCustomization.elementPositions[item.id];
            const position = savedPosition && Number.isFinite(savedPosition.x) && Number.isFinite(savedPosition.y)
                ? getElementPosition(item.id)
                : fallback;
            if (!savedPosition || !Number.isFinite(savedPosition.x) || !Number.isFinite(savedPosition.y)) {
                if (!currentCustomization.elementPositions) currentCustomization.elementPositions = {};
                currentCustomization.elementPositions[item.id] = {
                    x: Math.max(0.05, Math.min(0.95, fallback.x)),
                    y: Math.max(0.12, Math.min(0.88, fallback.y))
                };
            }
            const centerX = width * position.x;
            const centerY = height * position.y;
            if (item.text) {
                const fontSize = Math.max(12, Number(currentCustomization.textSize) * width / 450);
                context.font = `bold ${fontSize}px "Plus Jakarta Sans", sans-serif`;
                context.textAlign = "center";
                context.textBaseline = "middle";
                const textWidth = Math.min(width * 0.55, context.measureText(item.text).width);
                const textHeight = fontSize * 1.35;
                context.strokeStyle = isDarkGarment ? "rgba(15, 23, 42, 0.75)" : "rgba(255, 255, 255, 0.85)";
                context.lineWidth = Math.max(1.5, height * 0.003);
                context.strokeText(item.text, centerX, centerY, width * 0.55);
                context.fillStyle = currentCustomization.textColor || "#1e232a";
                context.fillText(item.text, centerX, centerY, width * 0.55);
                renderedElementBounds.push({
                    id: item.id,
                    left: centerX - textWidth / 2,
                    top: centerY - textHeight / 2,
                    right: centerX + textWidth / 2,
                    bottom: centerY + textHeight / 2
                });
                return;
            }

            const sourceRect = item.sourceRect || {
                x: 0, y: 0, width: item.image.naturalWidth, height: item.image.naturalHeight
            };
            const scale = Math.min(item.maxWidth / sourceRect.width, item.maxHeight / sourceRect.height);
            const imageWidth = sourceRect.width * scale;
            const imageHeight = sourceRect.height * scale;
            const drawX = centerX - imageWidth / 2;
            const drawY = centerY - imageHeight / 2;
            if (isDarkGarment && item.sourceRect) {
                const tempCanvas = document.createElement("canvas");
                tempCanvas.width = sourceRect.width;
                tempCanvas.height = sourceRect.height;
                const tempCtx = tempCanvas.getContext("2d");
                tempCtx.drawImage(item.image, sourceRect.x, sourceRect.y, sourceRect.width, sourceRect.height, 0, 0, sourceRect.width, sourceRect.height);
                tempCtx.globalCompositeOperation = "source-in";
                tempCtx.fillStyle = "#F8FAFC";
                tempCtx.fillRect(0, 0, tempCanvas.width, tempCanvas.height);
                context.drawImage(tempCanvas, drawX, drawY, imageWidth, imageHeight);
            } else {
                context.drawImage(item.image, sourceRect.x, sourceRect.y, sourceRect.width, sourceRect.height, drawX, drawY, imageWidth, imageHeight);
            }
            renderedElementBounds.push({
                id: item.id,
                left: drawX,
                top: drawY,
                right: drawX + imageWidth,
                bottom: drawY + imageHeight
            });
        });

        context.globalCompositeOperation = "destination-in";
        context.drawImage(garment2dPreview, 0, 0, width, height);
        context.globalCompositeOperation = "source-over";

        outputContext.drawImage(customizationArtworkCanvas, 0, 0);
    };

    const update2DPreview = () => {
        if (!garment2dPreview) return;
        const garmentName = currentProductType === "hoodie" ? "hoodie" : "t-shirt";
        const direction = directions2D[current2DDirectionIndex];
        const nextSrc = `image/${garmentName}/${garmentName}_${direction}.png`;

        garment2dPreview.hidden = true;
        garment2dPreview.alt = `${currentProductType === "hoodie" ? "Pullover hoodie" : "Classic T-shirt"} ${direction.replace("-", " ")} view`;
        if (customization2DCanvas) {
            customization2DCanvas.setAttribute("aria-label", garment2dPreview.alt + " with custom design");
        }

        if (garment2dPreview.getAttribute("src") !== nextSrc) {
            garment2dPreview.onload = () => render2DCustomization();
            garment2dPreview.src = nextSrc;
        } else if (garment2dPreview.complete && garment2dPreview.naturalWidth) {
            render2DCustomization();
        }
    };

    let dragged2DElement = null;
    const updateDesignElementPosition = (elementId, x, y) => {
        if (!currentCustomization.elementPositions || typeof currentCustomization.elementPositions !== "object"
            || Array.isArray(currentCustomization.elementPositions)) {
            currentCustomization.elementPositions = {};
        }
        currentCustomization.elementPositions[elementId] = {
            x: Math.max(0.05, Math.min(0.95, x)),
            y: Math.max(0.12, Math.min(0.88, y))
        };
        render2DCustomization();
        schedule3DTextureBake();
    };
    const getCustomizationCanvasPoint = event => {
        const rect = customization2DCanvas.getBoundingClientRect();
        const scale = Math.min(rect.width / customization2DCanvas.width, rect.height / customization2DCanvas.height);
        const displayedWidth = customization2DCanvas.width * scale;
        const displayedHeight = customization2DCanvas.height * scale;
        const offsetX = (rect.width - displayedWidth) / 2;
        const offsetY = (rect.height - displayedHeight) / 2;
        return {
            x: (event.clientX - rect.left - offsetX) / displayedWidth * customization2DCanvas.width,
            y: (event.clientY - rect.top - offsetY) / displayedHeight * customization2DCanvas.height
        };
    };
    if (customization2DCanvas) {
        customization2DCanvas.addEventListener("pointerdown", event => {
            if (is3DView || !renderedElementBounds.length) return;
            const point = getCustomizationCanvasPoint(event);
            const hit = renderedElementBounds.slice().reverse().find(bounds =>
                point.x >= bounds.left - 10 && point.x <= bounds.right + 10
                && point.y >= bounds.top - 10 && point.y <= bounds.bottom + 10
            );
            if (!hit) return;
            event.preventDefault();
            dragged2DElement = hit.id;
            customization2DCanvas.setPointerCapture(event.pointerId);
            customization2DCanvas.style.cursor = "grabbing";
        });
        customization2DCanvas.addEventListener("pointermove", event => {
            if (!dragged2DElement || is3DView) return;
            const point = getCustomizationCanvasPoint(event);
            updateDesignElementPosition(
                dragged2DElement,
                point.x / customization2DCanvas.width,
                point.y / customization2DCanvas.height
            );
        });
        const stop2DDrag = () => {
            dragged2DElement = null;
            customization2DCanvas.style.cursor = "grab";
        };
        customization2DCanvas.addEventListener("pointerup", stop2DDrag);
        customization2DCanvas.addEventListener("pointercancel", stop2DDrag);
        customization2DCanvas.addEventListener("lostpointercapture", stop2DDrag);
    }

    const updatePriceDisplay = () => {
        const base = prices[currentProductType] || 350;
        const sizeAddon = sizePrices[currentSize] || 0;
        const colorAddon = colorPrices[currentColor] || 0;
        const hasText = Boolean((currentCustomization.text || "").trim() || (currentCustomization.backText || "").trim());
        const textAddon = hasText ? 50.00 : 0.00;
        const graphicAddon = currentCustomization.graphic ? 75.00 : 0.00;
        const total = base + sizeAddon + colorAddon + textAddon + graphicAddon;
        const formatCurrency = amount => `₱${amount.toFixed(2)}`;

        if (currentPriceElem) currentPriceElem.textContent = formatCurrency(total);
        if (basePriceElem) basePriceElem.textContent = formatCurrency(base);
        if (sizePriceElem) sizePriceElem.textContent = formatCurrency(sizeAddon);
        if (colorPriceElem) colorPriceElem.textContent = formatCurrency(colorAddon);
        if (textPriceElem) textPriceElem.textContent = formatCurrency(textAddon);
        if (graphicPriceElem) graphicPriceElem.textContent = formatCurrency(graphicAddon);
        if (totalPriceElem) totalPriceElem.textContent = formatCurrency(total);
        if (summaryPrice) summaryPrice.textContent = formatCurrency(total);
    };

    const syncUIWithCurrentView = () => {
        if (customTextInput && customTextInput.value !== currentCustomization.text) {
            customTextInput.value = currentCustomization.text;
        }
        if (customTextBackInput && customTextBackInput.value !== currentCustomization.backText) {
            customTextBackInput.value = currentCustomization.backText;
        }
        updateTextCounter();
        if (textColorInput) {
            currentCustomization.textColor = /^#[0-9a-f]{6}$/i.test(currentCustomization.textColor)
                ? currentCustomization.textColor
                : "#1e232a";
            textColorInput.value = currentCustomization.textColor;
        }
        if (textSizeInput) {
            const textSize = Number(currentCustomization.textSize);
            currentCustomization.textSize = Number.isFinite(textSize) ? Math.max(14, Math.min(48, textSize)) : 28;
            textSizeInput.value = String(currentCustomization.textSize);
            if (textSizeValue) textSizeValue.textContent = `${currentCustomization.textSize} px`;
        }

        if (textPositionSelect) {
            if (textPositionSelect.value !== (currentCustomization.position || "center")) {
                textPositionSelect.value = currentCustomization.position || "center";
            }
            currentCustomization.position = textPositionSelect.value;
        }
        if (backTextPositionSelect) {
            if (backTextPositionSelect.value !== (currentCustomization.backPosition || "center")) {
                backTextPositionSelect.value = currentCustomization.backPosition || "center";
            }
            currentCustomization.backPosition = backTextPositionSelect.value;
        }
        if (graphicPositionSelect) {
            if (graphicPositionSelect.value !== (currentCustomization.graphicPosition || "center")) {
                graphicPositionSelect.value = currentCustomization.graphicPosition || "center";
            }
            currentCustomization.graphicPosition = graphicPositionSelect.value;
        }

        if (currentCustomization.graphic && currentCustomization.graphicSrc) {
            if (hiddenAssetGraphic.getAttribute("src") !== currentCustomization.graphicSrc) {
                hiddenAssetGraphic.onload = () => {
                    render2DCustomization();
                    schedule3DTextureBake();
                };
                hiddenAssetGraphic.src = currentCustomization.graphicSrc;
            }
        } else {
            hiddenAssetGraphic.removeAttribute("src");
        }

        const pictureSrc = currentCustomization.customPicture && currentCustomization.customPicture.src;
        if (pictureSrc) {
            if (hiddenAssetPicture.getAttribute("src") !== pictureSrc) {
                hiddenAssetPicture.onload = () => {
                    render2DCustomization();
                    schedule3DTextureBake();
                };
                hiddenAssetPicture.src = pictureSrc;
            }
        } else {
            hiddenAssetPicture.removeAttribute("src");
        }

        render2DCustomization();
        schedule3DTextureBake();

        if (summaryText) {
            const textSummary = [
                currentCustomization.text && `Front: ${currentCustomization.text}`,
                currentCustomization.backText && `Back: ${currentCustomization.backText}`
            ].filter(Boolean);
            summaryText.textContent = textSummary.join(" | ") || "None";
        }
        if (summaryGraphic) {
            const graphic = currentCustomization.graphic ? `Design ${currentCustomization.graphic.replace("design_", "")}` : "";
            const picture = currentCustomization.customPicture ? "Custom picture" : "";
            summaryGraphic.textContent = [graphic, picture].filter(Boolean).join(" + ") || "None";
        }
        if (summaryPosition) {
            summaryPosition.textContent = `Front: ${currentCustomization.position || "center"}; Back: ${currentCustomization.backPosition || "center"}`;
        }
        if (summaryGraphicPosition) {
            summaryGraphicPosition.textContent = currentCustomization.graphicPosition || "center";
        }
        if (summaryDrawing) {
            summaryDrawing.textContent = drawingCanvas && !isCanvasBlank(drawingCanvas) ? "Included" : "None";
        }
        if (removeCustomPictureBtn) {
            removeCustomPictureBtn.hidden = !currentCustomization.customPicture;
        }
    };

    const applyGarmentStyles = () => {
        const modelSrc = modelPaths[currentProductType] || modelPaths.tshirt;
        if (modelViewer) {
            const modelChanged = modelViewer.getAttribute("src") !== modelSrc;
            if (modelChanged) {
                hasLoaded3DModel = false;
            }
            modelViewer.setAttribute("src", modelSrc);
            modelViewer.style.filter = "none";
            if (!modelChanged) schedule3DTextureBake();
        }
        update2DPreview();
        syncUIWithCurrentView();
    };

    const getDesignHistory = () => designHistory;

    const updateCartCount = () => {
        const badge = document.getElementById("cart-count") || (cartBtn ? cartBtn.querySelector("span") : null);
        if (badge) badge.textContent = getDesignHistory().length;
    };

    const catalogProducts = [
        { type: "tshirt", name: "Classic T-Shirt", price: 350, image: "image/product/2D_product_plain_white_tshirt.png" },
        { type: "hoodie", name: "Pullover Hoodie", price: 650, image: "image/product/2D_product_plain_white_hoodie.png" }
    ];

    let catalogType = "all";
    let activeSavedTab = "history";

    const catalogToolbar = document.createElement("div");
    catalogToolbar.className = "catalog-toolbar";
    catalogToolbar.innerHTML = `
        <div class="catalog-type-switch" aria-label="Garment type">
            <button type="button" data-catalog-type="all" class="active">All</button>
            <button type="button" data-catalog-type="tshirt">T-Shirt</button>
            <button type="button" data-catalog-type="hoodie">Hoodie</button>
        </div>
        <input type="search" id="catalog-search" placeholder="Search products by name" aria-label="Search products">
        <select id="catalog-price-filter" aria-label="Filter by price">
            <option value="all">All prices</option>
            <option value="under500">Under ₱500</option>
            <option value="500to700">₱500–₱700</option>
        </select>
        <button type="button" id="clear-catalog-filter" class="clear-filter-btn">Clear filters</button>
    `;
    const catalogGridContainer = document.querySelector(".catalog-grid-container");
    if (catalogGridContainer) catalogGridContainer.prepend(catalogToolbar);

    const productGrid = document.querySelector(".catalog-grid-container .product-grid");
    const catalogSearch = document.getElementById("catalog-search");
    const catalogPriceFilter = document.getElementById("catalog-price-filter");
    const clearCatalogFilter = document.getElementById("clear-catalog-filter");

    const hasCurrentDesignChanges = () => currentSize !== "S" || currentColor !== "white"
        || Boolean((currentCustomization.text || "").trim())
        || Boolean((currentCustomization.backText || "").trim())
        || Boolean(currentCustomization.graphic || currentCustomization.customPicture)
        || currentCustomization.position !== "center"
        || currentCustomization.backPosition !== "center"
        || currentCustomization.graphicPosition !== "center"
        || currentCustomization.textColor !== "#1e232a"
        || Number(currentCustomization.textSize) !== 28
        || (drawingCanvas && !isCanvasBlank(drawingCanvas));

    const openCustomization = (type) => {
        const nextProductType = type === "hoodie" ? "hoodie" : "tshirt";
        if (currentProductType !== nextProductType) {
            if (hasCurrentDesignChanges() && !window.confirm("Switching garments will discard the current design. Continue?")) return;
            resetDesignState();
        }
        currentProductType = nextProductType;
        catalogType = currentProductType;
        clearSaveStatus();
        catalogToolbar.querySelectorAll("[data-catalog-type]").forEach(button => {
            button.classList.toggle("active", button.dataset.catalogType === currentProductType);
        });
        if (catalogView) catalogView.classList.add("studio-hidden");
        if (customizationStudio) customizationStudio.classList.remove("studio-hidden");
        const garmentSwitch = document.getElementById("garment-switch-btn");
        if (garmentSwitch) garmentSwitch.textContent = currentProductType === "hoodie" ? "Switch to T-Shirt" : "Switch to Hoodie";
        if (summaryApparel) summaryApparel.textContent = currentProductType === "hoodie" ? "Pullover Hoodie" : "Classic T-Shirt";
        applyGarmentStyles();
        updatePriceDisplay();
    };

    const productModal = document.createElement("div");
    productModal.id = "product-detail-modal";
    productModal.className = "modal-hidden";
    productModal.innerHTML = `<div class="product-detail-card" role="dialog" aria-modal="true">
        <button type="button" id="close-product-detail" aria-label="Close product details">×</button>
        <div id="product-detail-content"></div>
    </div>`;
    document.body.appendChild(productModal);

    const openProductDetails = (type) => {
        const product = catalogProducts.find(item => item.type === type);
        if (!product) return;
        document.getElementById("product-detail-content").innerHTML = `
            <img src="${product.image}" alt="${product.name}">
            <h2>${product.name}</h2>
            <p class="product-detail-price">₱${product.price.toFixed(2)}</p>
            <button type="button" id="detail-customize-btn" class="select-product-btn" data-type="${product.type}">Customize</button>`;
        productModal.classList.remove("modal-hidden");
        document.getElementById("detail-customize-btn").addEventListener("click", () => {
            productModal.classList.add("modal-hidden");
            openCustomization(type);
        });
    };

    document.getElementById("close-product-detail").addEventListener("click", () => productModal.classList.add("modal-hidden"));
    productModal.addEventListener("click", event => {
        if (event.target === productModal) productModal.classList.add("modal-hidden");
    });

    const renderCatalog = () => {
        if (!productGrid) return;
        const query = catalogSearch ? catalogSearch.value.trim().toLowerCase() : "";
        const priceFilter = catalogPriceFilter ? catalogPriceFilter.value : "all";
        let visibleCount = 0;

        productGrid.querySelectorAll(".product-card").forEach(card => {
            const type = card.dataset.product || card.getAttribute("data-type");
            const product = catalogProducts.find(item => item.type === type);
            if (!product) {
                card.hidden = true;
                return;
            }

            const nameMatches = !query || product.name.toLowerCase().includes(query);
            const priceMatches = priceFilter === "all"
                || (priceFilter === "under500" && product.price < 500)
                || (priceFilter === "500to700" && product.price >= 500 && product.price <= 700);
            const typeMatches = catalogType === "all" || type === catalogType;
            const visible = typeMatches && nameMatches && priceMatches;
            card.hidden = !visible;
            if (visible) visibleCount++;

            if (!card.querySelector(".view-product-btn")) {
                const viewButton = document.createElement("button");
                viewButton.type = "button";
                viewButton.className = "view-product-btn";
                viewButton.dataset.type = type;
                viewButton.textContent = "View";
                const customizeButton = card.querySelector(".select-product-btn");
                if (customizeButton && card.querySelector(".product-info")) {
                    card.querySelector(".product-info").insertBefore(viewButton, customizeButton);
                }
            }
        });

        let emptyMessage = productGrid.querySelector(".catalog-empty");
        if (visibleCount === 0) {
            if (!emptyMessage) {
                emptyMessage = document.createElement("p");
                emptyMessage.className = "catalog-empty";
                productGrid.appendChild(emptyMessage);
            }
            emptyMessage.textContent = "No products found";
            emptyMessage.hidden = false;
        } else if (emptyMessage) {
            emptyMessage.hidden = true;
        }

        productGrid.querySelectorAll(".view-product-btn").forEach(btn => {
            if (btn.dataset.bound !== "true") {
                btn.dataset.bound = "true";
                btn.addEventListener("click", () => openProductDetails(btn.dataset.type));
            }
        });
    };

    catalogToolbar.querySelectorAll("[data-catalog-type]").forEach(button => {
        button.addEventListener("click", () => {
            catalogType = button.dataset.catalogType;
            catalogToolbar.querySelectorAll("[data-catalog-type]").forEach(item => item.classList.toggle("active", item === button));
            renderCatalog();
        });
    });
    if (catalogSearch) catalogSearch.addEventListener("input", renderCatalog);
    if (catalogPriceFilter) catalogPriceFilter.addEventListener("change", renderCatalog);
    if (clearCatalogFilter) {
        clearCatalogFilter.addEventListener("click", () => {
            catalogType = "all";
            if (catalogSearch) catalogSearch.value = "";
            if (catalogPriceFilter) catalogPriceFilter.value = "all";
            catalogToolbar.querySelectorAll("[data-catalog-type]").forEach(item => {
                item.classList.toggle("active", item.dataset.catalogType === "all");
            });
            renderCatalog();
        });
    }
    renderCatalog();

    const previewHeader = document.getElementById("preview-header");
    if (previewHeader) {
        const garmentSwitch = document.createElement("button");
        garmentSwitch.type = "button";
        garmentSwitch.id = "garment-switch-btn";
        garmentSwitch.textContent = currentProductType === "hoodie" ? "Switch to T-Shirt" : "Switch to Hoodie";
        garmentSwitch.addEventListener("click", () => openCustomization(currentProductType === "hoodie" ? "tshirt" : "hoodie"));
        previewHeader.appendChild(garmentSwitch);
    }

    const loadPreviewImage = src => new Promise((resolve, reject) => {
        const image = new Image();
        image.onload = () => resolve(image);
        image.onerror = () => reject(new Error("A saved design image could not be loaded."));
        image.src = src;
    });

    const renderSavedDesignPreview = async (canvas, design) => {
        const context = canvas.getContext("2d");
        const customization = design.customization || {};
        const garmentPath = design.productType === "hoodie"
            ? "image/hoodie/hoodie_south.png"
            : "image/t-shirt/t-shirt_south.png";
        try {
            const garment = await loadPreviewImage(appUrl(garmentPath));
            const width = canvas.width;
            const height = canvas.height;
            context.clearRect(0, 0, width, height);
            const scale = Math.min(width / garment.naturalWidth, height / garment.naturalHeight);
            const garmentWidth = garment.naturalWidth * scale;
            const garmentHeight = garment.naturalHeight * scale;
            const garmentX = (width - garmentWidth) / 2;
            const garmentY = (height - garmentHeight) / 2;
            context.save();
            context.filter = colorFiltersMap[design.color] || "none";
            context.drawImage(garment, garmentX, garmentY, garmentWidth, garmentHeight);
            context.restore();

            const artwork = document.createElement("canvas");
            artwork.width = width;
            artwork.height = height;
            const artworkContext = artwork.getContext("2d");
            const positions = customization.elementPositions || {};
            const getPosition = (elementId, index) => {
                const saved = positions[elementId];
                return saved && Number.isFinite(saved.x) && Number.isFinite(saved.y)
                    ? saved
                    : { x: 0.5, y: 0.44 + index * 0.06 };
            };
            const errors = [];
            const drawArtworkImage = async (src, elementId, index) => {
                if (!src) return;
                try {
                    const image = await loadPreviewImage(src);
                    const maxWidth = width * 0.24;
                    const maxHeight = height * 0.28;
                    const imageScale = Math.min(maxWidth / image.naturalWidth, maxHeight / image.naturalHeight);
                    const imageWidth = image.naturalWidth * imageScale;
                    const imageHeight = image.naturalHeight * imageScale;
                    const position = getPosition(elementId, index);
                    artworkContext.drawImage(
                        image,
                        width * position.x - imageWidth / 2,
                        height * position.y - imageHeight / 2,
                        imageWidth,
                        imageHeight
                    );
                } catch (error) {
                    errors.push(error);
                }
            };

            const text = typeof customization.text === "string" ? customization.text.trim() : "";
            if (text) {
                const position = getPosition("text", 1);
                artworkContext.fillStyle = /^#[0-9a-f]{6}$/i.test(customization.textColor)
                    ? customization.textColor
                    : "#1e232a";
                artworkContext.font = `bold ${Math.max(8, Number(customization.textSize || 28) * width / 450)}px sans-serif`;
                artworkContext.textAlign = "center";
                artworkContext.textBaseline = "middle";
                artworkContext.fillText(text, width * position.x, height * position.y, width * 0.55);
            }

            const graphicSrc = customization.graphicSrc || {
                design_1: "image/graphic/graphic_design_1.png",
                design_2: "image/graphic/graphic_design_2.png",
                design_3: "image/graphic/graphic_design_3.png"
            }[customization.graphic];
            if (graphicSrc) await drawArtworkImage(appUrl(graphicSrc), "graphic", 0);
            if (customization.customPicture && customization.customPicture.src) {
                await drawArtworkImage(appUrl(customization.customPicture.src), "picture", 2);
            }
            const drawing = design.drawingData || design.drawingDataUrl;
            if (drawing) await drawArtworkImage(drawing, "drawing", 3);

            artworkContext.globalCompositeOperation = "destination-in";
            artworkContext.drawImage(garment, garmentX, garmentY, garmentWidth, garmentHeight);
            context.drawImage(artwork, 0, 0);
            canvas.title = errors.length
                ? "Some saved design elements could not be previewed."
                : "Saved design preview";
            if (errors.length) console.error("Could not load all saved design preview elements:", errors);
        } catch (error) {
            context.clearRect(0, 0, canvas.width, canvas.height);
            context.fillStyle = "#5b2520";
            context.font = "12px sans-serif";
            context.textAlign = "center";
            context.fillText("Preview unavailable", canvas.width / 2, canvas.height / 2);
            canvas.title = error.message;
            console.error("Could not render saved design preview:", error);
        }
    };

    const renderSavedDesigns = () => {
        if (!savedList) return;
        let designs = getDesignHistory();
        if (activeSavedTab === "favorites") designs = designs.filter(design => design.favorite);

        if (designs.length === 0) {
            savedList.innerHTML = activeSavedTab === "favorites"
                ? "<p>No favorite designs yet.</p>"
                : "<p>No design history yet.</p>";
            return;
        }

        const escapeHtml = value => String(value).replace(/[&<>"']/g, character => ({
            "&": "&amp;",
            "<": "&lt;",
            ">": "&gt;",
            "\"": "&quot;",
            "'": "&#39;"
        })[character]);
        savedList.innerHTML = designs.map((d) => {
            const designName = d.productType === "hoodie" ? "Pullover Hoodie" : "Classic T-Shirt";
            const favoriteAction = d.favorite
                ? `Remove ${designName} from favorites`
                : `Add ${designName} to favorites`;
            return `
            <div class="saved-item">
                <canvas class="saved-preview" width="240" height="180" data-id="${escapeHtml(d.id)}" role="img" aria-label="${designName} saved design preview"></canvas>
                <div class="saved-item-details">
                    <strong>${designName}</strong>
                    <p>Size: ${escapeHtml(d.size)} | Color: ${escapeHtml(d.color)} | <strong>${escapeHtml(d.price || d.totalPrice || "")}</strong></p>
                    ${d.createdAt ? `<small>${escapeHtml(new Date(d.createdAt).toLocaleString())}</small>` : ""}
                </div>
                <div class="saved-item-actions">
                    <button type="button" class="favorite-btn" data-id="${escapeHtml(d.id)}" title="${favoriteAction}" aria-label="${favoriteAction}" aria-pressed="${d.favorite ? "true" : "false"}">${d.favorite ? "♥" : "♡"}</button>
                    <button type="button" class="saved-open-btn" data-id="${escapeHtml(d.id)}">Open</button>
                    <button type="button" class="saved-copy-btn" data-id="${escapeHtml(d.id)}">Save copy</button>
                    <button type="button" class="saved-delete-btn" data-id="${escapeHtml(d.id)}">Delete</button>
                </div>
            </div>
        `; }).join("");

        savedList.querySelectorAll(".saved-preview").forEach(canvas => {
            const design = designs.find(item => item.id === canvas.dataset.id);
            if (design) renderSavedDesignPreview(canvas, design);
        });

        savedList.querySelectorAll(".saved-open-btn").forEach(btn => {
            btn.addEventListener("click", () => openSavedDesign(btn.dataset.id));
        });

        savedList.querySelectorAll(".saved-copy-btn").forEach(btn => {
            btn.addEventListener("click", async () => {
                const source = getDesignHistory().find(item => item.id === btn.dataset.id);
                if (!source) return;
                const copy = {
                    productType: source.productType,
                    size: source.size,
                    color: source.color,
                    customization: { ...(source.customization || {}) },
                    drawingData: source.drawingData || source.drawingDataUrl || ""
                };
                btn.disabled = true;
                try {
                    const result = await requestApi("/api/designs", {
                        method: "POST",
                        headers: { "Content-Type": "application/json" },
                        body: JSON.stringify(copy)
                    });
                    designHistory.unshift(result.design);
                    updateCartCount();
                    renderSavedDesigns();
                    showToast("Saved a copy of the design.");
                } catch (error) {
                    btn.disabled = false;
                    showToast(error.message);
                }
            });
        });

        savedList.querySelectorAll(".favorite-btn").forEach(btn => {
            btn.addEventListener("click", async () => {
                const target = getDesignHistory().find(item => item.id === btn.dataset.id);
                if (!target) return;
                try {
                    const result = await requestApi(`/api/designs/${encodeURIComponent(target.id)}/favorite`, {
                        method: "PUT",
                        headers: { "Content-Type": "application/json" },
                        body: JSON.stringify({ favorite: !target.favorite })
                    });
                    target.favorite = result.favorite;
                    renderSavedDesigns();
                } catch (error) {
                    showToast(error.message);
                }
            });
        });

        savedList.querySelectorAll(".saved-delete-btn").forEach(btn => {
            btn.addEventListener("click", async () => {
                if (!window.confirm("Delete this saved design? This cannot be undone.")) return;
                try {
                    await requestApi(`/api/designs/${encodeURIComponent(btn.dataset.id)}`, { method: "DELETE" });
                    designHistory = designHistory.filter(item => item.id !== btn.dataset.id);
                    updateCartCount();
                    renderSavedDesigns();
                } catch (error) {
                    showToast(error.message);
                }
            });
        });
    };

    if (!savedPanel) {
        savedPanel = document.createElement("div");
        savedPanel.id = "saved-panel";
        savedPanel.className = "studio-hidden";
        savedPanel.innerHTML = `
            <div class="saved-panel-card">
                <div class="saved-panel-header">
                    <h3>My Saved Designs</h3>
                    <button type="button" id="close-saved" aria-label="Close saved designs">&times;</button>
                </div>
                <div class="saved-tabs">
                    <button type="button" data-saved-tab="history" class="active">History</button>
                    <button type="button" data-saved-tab="favorites">Favorites</button>
                </div>
                <div id="saved-list"></div>
            </div>`;
        document.body.appendChild(savedPanel);
        savedList = document.getElementById("saved-list");
        closeSavedBtn = document.getElementById("close-saved");
        closeSavedBtn.addEventListener("click", () => savedPanel.classList.add("studio-hidden"));
        savedPanel.querySelectorAll("[data-saved-tab]").forEach(tab => {
            tab.addEventListener("click", () => {
                activeSavedTab = tab.dataset.savedTab;
                savedPanel.querySelectorAll("[data-saved-tab]").forEach(item => item.classList.toggle("active", item === tab));
                openSavedPanel(activeSavedTab);
            });
        });
    }

    const openSavedDesign = (indexOrId, onDrawingRestored) => {
        const designs = getDesignHistory();
        const state = indexOrId && typeof indexOrId === "object"
            ? indexOrId
            : typeof indexOrId === "string"
                ? designs.find(design => design.id === indexOrId)
                : designs[indexOrId];
        if (!state) return;

        clearSaveStatus();
        currentProductType = state.productType === "hoodie" ? "hoodie" : "tshirt";
        currentSize = state.size || "S";
        const supportedColor = Array.from(colorButtons).some(button => button.dataset.color === state.color);
        currentColor = supportedColor ? state.color : "white";
        currentCustomization = {
            text: "",
            position: "center",
            backText: "",
            backPosition: "center",
            graphicPosition: "center",
            graphic: "",
            graphicSrc: "",
            customPicture: null,
            textColor: "#1e232a",
            textSize: 28,
            elementPositions: {},
            surfacePositions: {},
            ...(state.customization || {})
        };
        if (!currentCustomization.elementPositions || typeof currentCustomization.elementPositions !== "object"
            || Array.isArray(currentCustomization.elementPositions)) {
            currentCustomization.elementPositions = {};
        }

        setSelection(sizeButtons, Array.from(sizeButtons).find(button => button.dataset.size === currentSize));
        setSelection(colorButtons, Array.from(colorButtons).find(button => button.dataset.color === currentColor));
        setSelection(graphicButtons, Array.from(graphicButtons).find(button => button.dataset.graphic === currentCustomization.graphic));

        if (summaryApparel) summaryApparel.textContent = currentProductType === "hoodie" ? "Pullover Hoodie" : "Classic T-Shirt";
        if (summarySize) summarySize.textContent = currentSize;
        if (summaryColor) {
            summaryColor.textContent = currentColor.charAt(0).toUpperCase() + currentColor.slice(1);
        }

        const savedDrawing = state.drawingData || state.drawingDataUrl;
        let drawingLoadPending = false;
        if (drawingCanvas && drawingCtx) {
            drawingCtx.clearRect(0, 0, drawingCanvas.width, drawingCanvas.height);
            drawingHistory = [];
            if (savedDrawing) {
                drawingLoadPending = true;
                const img = new Image();
                img.onload = () => {
                    drawingCtx.drawImage(img, 0, 0);
                    saveDrawingState();
                    syncDrawingToOverlay();
                    if (onDrawingRestored) onDrawingRestored();
                };
                img.onerror = () => {
                    const message = "The saved drawing could not be restored.";
                    if (saveStatusElem) saveStatusElem.textContent = message;
                    showToast(message);
                };
                img.src = savedDrawing;
            } else {
                saveDrawingState();
                syncDrawingToOverlay();
            }
        }

        if (catalogView) catalogView.classList.add("studio-hidden");
        if (customizationStudio) customizationStudio.classList.remove("studio-hidden");
        if (savedPanel) savedPanel.classList.add("studio-hidden");

        applyGarmentStyles();
        updatePriceDisplay();
        showToast("Design loaded.");
        if (!drawingLoadPending && onDrawingRestored) onDrawingRestored();
    };

    const buildDesignSummary = () => ({
        garmentType: currentProductType,
        garmentName: currentProductType === "hoodie" ? "Pullover Hoodie" : "Classic T-Shirt",
        size: currentSize,
        color: currentColor,
        text: currentCustomization.text || "",
        backText: currentCustomization.backText || "",
        textColor: currentCustomization.textColor || "#1e232a",
        textSize: Number(currentCustomization.textSize) || 28,
        textPosition: currentCustomization.position || "center",
        backTextPosition: currentCustomization.backPosition || "center",
        graphicPosition: currentCustomization.graphicPosition || "center",
        elementPositions: currentCustomization.elementPositions || {},
        graphic: currentCustomization.graphic || "",
        picture: currentCustomization.customPicture ? currentCustomization.customPicture.src : "",
        drawing: drawingCanvas && !isCanvasBlank(drawingCanvas) ? drawingCanvas.toDataURL("image/png") : "",
        patternStyle: "",
        totalPrice: totalPriceElem ? totalPriceElem.textContent : `₱${(prices[currentProductType] || 350).toFixed(2)}`
    });

    const renderFallbackPngDataUrl = async () => {
        if (customization2DCanvas && customization2DCanvas.width && customization2DCanvas.height) {
            render2DCustomization();
            return customization2DCanvas.toDataURL("image/png");
        }
        const exportCanvas = document.createElement("canvas");
        exportCanvas.width = 1024;
        exportCanvas.height = 1024;
        const ctx = exportCanvas.getContext("2d");
        const garmentPath = currentProductType === "hoodie"
            ? "image/hoodie/hoodie_south.png"
            : "image/t-shirt/t-shirt_south.png";
        try {
            const garment = await loadPreviewImage(appUrl(garmentPath));
            const scale = Math.min(exportCanvas.width / garment.naturalWidth, exportCanvas.height / garment.naturalHeight);
            const gw = garment.naturalWidth * scale;
            const gh = garment.naturalHeight * scale;
            const gx = (exportCanvas.width - gw) / 2;
            const gy = (exportCanvas.height - gh) / 2;
            ctx.save();
            ctx.filter = colorFiltersMap[currentColor] || "none";
            ctx.drawImage(garment, gx, gy, gw, gh);
            ctx.restore();
        } catch {
            ctx.fillStyle = getGarmentSwatchHex(currentColor);
            ctx.fillRect(0, 0, exportCanvas.width, exportCanvas.height);
        }

        const frontText = (currentCustomization.text || "").trim();
        if (frontText) {
            const pos = getElementPosition("text");
            ctx.fillStyle = currentCustomization.textColor || "#1e232a";
            ctx.font = `bold ${Math.max(20, Number(currentCustomization.textSize || 28) * 1.4)}px sans-serif`;
            ctx.textAlign = "center";
            ctx.textBaseline = "middle";
            ctx.fillText(frontText, exportCanvas.width * pos.x, exportCanvas.height * pos.y);
        }
        return exportCanvas.toDataURL("image/png");
    };

    const exportDesignAsPng = async () => {
        const fileName = `threadcraft-design-${new Date().toISOString().slice(0, 10)}.png`;
        const triggerDownload = dataUrl => {
            const link = document.createElement("a");
            link.href = dataUrl;
            link.download = fileName;
            document.body.appendChild(link);
            link.click();
            link.remove();
        };

        if (is3DView && modelViewer) {
            if (typeof modelViewer.toDataURL === "function") {
                try {
                    const dataUrl = await modelViewer.toDataURL("image/png");
                    if (dataUrl && dataUrl.startsWith("data:image/png")) {
                        triggerDownload(dataUrl);
                        showToast("Exported design as PNG.");
                        return;
                    }
                } catch {}
            }
            const glCanvas = modelViewer.shadowRoot && modelViewer.shadowRoot.querySelector("canvas");
            if (glCanvas && glCanvas.width && glCanvas.height) {
                try {
                    triggerDownload(glCanvas.toDataURL("image/png"));
                    showToast("Exported design as PNG.");
                    return;
                } catch {}
            }
        }

        const pngDataUrl = await renderFallbackPngDataUrl();
        triggerDownload(pngDataUrl);
        showToast("Exported design as PNG.");
    };

    const bindPngExportButton = () => {
        const configurationSection = document.getElementById("configuration");
        let exportButton = document.getElementById("export-design");
        if (!exportButton && configurationSection) {
            exportButton = document.createElement("button");
            exportButton.type = "button";
            exportButton.id = "export-design";
            configurationSection.appendChild(exportButton);
        }
        if (!exportButton) return;
        const freshButton = exportButton.cloneNode(true);
        exportButton.replaceWith(freshButton);
        freshButton.setAttribute("type", "button");
        freshButton.textContent = "Export Design (PNG)";
        freshButton.addEventListener("click", event => {
            event.preventDefault();
            event.stopPropagation();
            if (typeof event.stopImmediatePropagation === "function") {
                event.stopImmediatePropagation();
            }
            exportDesignAsPng();
        }, { capture: true });
    };

    const configurationSection = document.getElementById("configuration");
    if (configurationSection) {
        const summary = document.createElement("div");
        summary.id = "design-summary";
        summary.innerHTML = `
            <h4>Design Summary</h4>
            <dl>
                <div><dt>Garment</dt><dd id="summary-apparel">Classic T-Shirt</dd></div>
                <div><dt>Size</dt><dd id="summary-size">S</dd></div>
                <div><dt>Color</dt><dd id="summary-color">White</dd></div>
                <div><dt>Text</dt><dd id="summary-text">None</dd></div>
                <div><dt>Front/back text positions</dt><dd id="summary-position">Front: center; Back: center</dd></div>
                <div><dt>Graphic/Picture</dt><dd id="summary-graphic">None</dd></div>
                <div><dt>Graphic position</dt><dd id="summary-graphic-position">center</dd></div>
                <div><dt>Drawing</dt><dd id="summary-drawing">None</dd></div>
                <div><dt>Total price</dt><dd id="summary-price">₱350.00</dd></div>
            </dl>`;
        configurationSection.prepend(summary);
    }
    bindPngExportButton();

    summaryApparel = document.getElementById("summary-apparel");
    summarySize = document.getElementById("summary-size");
    summaryColor = document.getElementById("summary-color");
    summaryText = document.getElementById("summary-text");
    summaryGraphic = document.getElementById("summary-graphic");
    summaryPrice = document.getElementById("summary-price");
    summaryPosition = document.getElementById("summary-position");
    summaryGraphicPosition = document.getElementById("summary-graphic-position");
    summaryDrawing = document.getElementById("summary-drawing");

    persistDesignForAuthentication = (endpoint, options) => {
        const drawingData = drawingCanvas && !isCanvasBlank(drawingCanvas)
            ? drawingCanvas.toDataURL("image/png")
            : "";
        const resumeState = {
            version: 1,
            pendingSave: endpoint === "/api/designs" && String(options.method || "GET").toUpperCase() === "POST",
            design: {
                productType: currentProductType,
                size: currentSize,
                color: currentColor,
                customization: { ...currentCustomization },
                drawingData
            },
            view: {
                is3DView,
                directionIndex: current2DDirectionIndex
            }
        };

        try {
            sessionStorage.setItem(authResumeStorageKey, JSON.stringify(resumeState));
        } catch {
            throw new Error("Your design could not be preserved for sign-in. It is still open; please keep this page and try again.");
        }
    };

    const showToast = (message) => {
        let toast = document.getElementById("toast");
        if (!toast) {
            toast = document.createElement("div");
            toast.id = "toast";
            document.body.appendChild(toast);
        }
        toast.style.cssText = "position:fixed; bottom:30px; right:30px; background:#A9432C; color:#FDFBF7; padding:14px 24px; border-radius:8px; z-index:9999; font-weight:600; font-size:15px; box-shadow:0 6px 16px rgba(0,0,0,0.2); transition:opacity 0.3s ease;";
        toast.textContent = message;
        toast.style.display = "block";
        toast.style.opacity = "1";
        setTimeout(() => {
            toast.style.opacity = "0";
            setTimeout(() => { toast.style.display = "none"; }, 300);
        }, 3500);
    };

    const setCustomPictureError = (message) => {
        if (customPictureError) customPictureError.textContent = message;
    };

    const resetDesignState = () => {
        customizationRevision++;
        currentSize = "S";
        currentColor = "white";
        currentCustomization = {
            text: "",
            position: "center",
            backText: "",
            backPosition: "center",
            graphicPosition: "center",
            graphic: "",
            graphicSrc: "",
            customPicture: null,
            textColor: "#1e232a",
            textSize: 28,
            elementPositions: {},
            surfacePositions: {}
        };

        setSelection(sizeButtons, Array.from(sizeButtons).find(button => button.dataset.size === "S"));
        setSelection(colorButtons, Array.from(colorButtons).find(button => button.dataset.color === "white"));
        setSelection(graphicButtons, null);

        if (summaryApparel) summaryApparel.textContent = currentProductType === "hoodie" ? "Pullover Hoodie" : "Classic T-Shirt";
        if (summarySize) summarySize.textContent = "S";
        if (summaryColor) summaryColor.textContent = "White";
        if (customPictureProgress) customPictureProgress.hidden = true;
        if (customPictureProgressBar) customPictureProgressBar.value = 0;
        if (customPictureProgressLabel) customPictureProgressLabel.textContent = "Preparing 0%";
        setCustomPictureError("");
        if (customPictureNotice) customPictureNotice.textContent = "";

        if (drawingCanvas && drawingCtx) {
            drawingCtx.clearRect(0, 0, drawingCanvas.width, drawingCanvas.height);
            drawingHistory = [];
            saveDrawingState();
            syncDrawingToOverlay();
        }

        clearSaveStatus();
        applyGarmentStyles();
        updatePriceDisplay();
    };

    const uploadCustomPicture = (file) => new Promise((resolve, reject) => {
        const request = new XMLHttpRequest();
        const formData = new FormData();
        formData.append("picture", file, file.name);
        request.open("POST", appUrl("/api/images"));
        request.withCredentials = true;
        request.upload.addEventListener("progress", (event) => {
            if (!event.lengthComputable) return;
            const percent = Math.round((event.loaded / event.total) * 100);
            if (customPictureProgressBar) customPictureProgressBar.value = percent;
            if (customPictureProgressLabel) customPictureProgressLabel.textContent = `Uploading ${percent}%`;
        });
        request.addEventListener("load", () => {
            let result = {};
            try {
                result = JSON.parse(request.responseText);
            } catch {
                reject(new Error("Unable to upload this image right now."));
                return;
            }
            if (!result || typeof result !== "object" || request.status !== 201 || typeof result.url !== "string") {
                reject(new Error(result && result.error || "Unable to upload this image right now."));
                return;
            }
            resolve(result);
        });
        request.addEventListener("error", () => reject(new Error("Unable to connect to the server.")));
        request.addEventListener("abort", () => reject(new Error("The image upload was cancelled.")));
        request.send(formData);
    });

    if (uploadCustomPictureBtn && customPictureInput) {
        uploadCustomPictureBtn.addEventListener("click", () => {
            if (currentUser) {
                customPictureInput.click();
                return;
            }
            try {
                persistDesignForAuthentication("/api/images", { method: "POST" });
                window.location.replace(appUrl("Auth%20index/login.html"));
            } catch (error) {
                showToast(error.message);
            }
        });
        customPictureInput.addEventListener("change", async () => {
            const file = customPictureInput.files && customPictureInput.files[0];
            customPictureInput.value = "";
            if (!file) return;

            const uploadRevision = customizationRevision;
            setCustomPictureError("");
            if (customPictureNotice) customPictureNotice.textContent = "";
            if (customPictureProgress) customPictureProgress.hidden = true;
            uploadCustomPictureBtn.disabled = true;
            if (removeCustomPictureBtn) removeCustomPictureBtn.disabled = true;

            try {
                if (customPictureProgress) customPictureProgress.hidden = false;
                if (customPictureProgressBar) customPictureProgressBar.value = 0;
                if (customPictureProgressLabel) customPictureProgressLabel.textContent = "Uploading picture";
                const uploadedPicture = await uploadCustomPicture(file);
                if (uploadRevision !== customizationRevision) return;
                currentCustomization.customPicture = { src: uploadedPicture.url };
                syncUIWithCurrentView();
                if (customPictureNotice) customPictureNotice.textContent = "This picture is private to your account.";
                if (customPictureProgressBar) customPictureProgressBar.value = 100;
                if (customPictureProgressLabel) customPictureProgressLabel.textContent = "Upload complete";
            } catch (error) {
                if (uploadRevision === customizationRevision) {
                    setCustomPictureError(error.message || "Unable to upload this image.");
                    if (customPictureProgress) customPictureProgress.hidden = true;
                }
            } finally {
                uploadCustomPictureBtn.disabled = false;
                if (removeCustomPictureBtn) removeCustomPictureBtn.disabled = false;
            }
        });
    }

    if (removeCustomPictureBtn) {
        removeCustomPictureBtn.addEventListener("click", () => {
            currentCustomization.customPicture = null;
            if (customPictureProgress) customPictureProgress.hidden = true;
            setCustomPictureError("");
            if (customPictureNotice) customPictureNotice.textContent = "";
            syncUIWithCurrentView();
        });
    }

    selectButtons.forEach(btn => {
        btn.addEventListener("click", () => {
            const type = btn.getAttribute("data-type") || btn.dataset.product || "tshirt";
            openCustomization(type);
        });
    });

    sizeButtons.forEach(btn => {
        btn.addEventListener("click", (e) => {
            const targetBtn = e.currentTarget;
            currentSize = targetBtn.getAttribute("data-size") || "S";
            setSelection(sizeButtons, targetBtn);
            if (summarySize) summarySize.textContent = currentSize;
            updatePriceDisplay();
        });
    });

    colorButtons.forEach(btn => {
        btn.addEventListener("click", () => {
            setSelection(colorButtons, btn);
            currentColor = btn.getAttribute("data-color") || "white";
            if (summaryColor) {
                summaryColor.textContent = btn.textContent.trim()
                    || (currentColor.charAt(0).toUpperCase() + currentColor.slice(1));
            }
            applyGarmentStyles();
            updatePriceDisplay();
        });
    });

    if (customTextInput) {
        customTextInput.addEventListener("input", (e) => {
            currentCustomization.text = e.target.value;
            updateTextCounter();
            syncUIWithCurrentView();
            updatePriceDisplay();
        });
    }
    if (customTextBackInput) {
        customTextBackInput.addEventListener("input", event => {
            currentCustomization.backText = event.target.value;
            updateTextCounter();
            syncUIWithCurrentView();
            updatePriceDisplay();
        });
    }

    const resetElementPosition = elementId => {
        if (currentCustomization.elementPositions) delete currentCustomization.elementPositions[elementId];
    };

    if (textPositionSelect) {
        textPositionSelect.addEventListener("change", event => {
            currentCustomization.position = event.target.value || "center";
            resetElementPosition("text");
            syncUIWithCurrentView();
        });
    }
    if (backTextPositionSelect) {
        backTextPositionSelect.addEventListener("change", event => {
            currentCustomization.backPosition = event.target.value || "center";
            resetElementPosition("textBack");
            syncUIWithCurrentView();
        });
    }
    if (graphicPositionSelect) {
        graphicPositionSelect.addEventListener("change", event => {
            currentCustomization.graphicPosition = event.target.value || "center";
            resetElementPosition("graphic");
            syncUIWithCurrentView();
        });
    }

    if (textColorInput) {
        textColorInput.addEventListener("input", event => {
            currentCustomization.textColor = event.target.value;
            syncUIWithCurrentView();
        });
    }

    if (textSizeInput) {
        textSizeInput.addEventListener("input", event => {
            currentCustomization.textSize = Number(event.target.value);
            syncUIWithCurrentView();
        });
    }

    graphicButtons.forEach(btn => {
        btn.addEventListener("click", () => {
            const graphicType = btn.getAttribute("data-graphic");
            if (!graphicType) return;
            const imgElem = btn.querySelector("img");
            const path = btn.dataset.graphicSrc || (imgElem ? imgElem.getAttribute("src") : "");

            currentCustomization.graphic = graphicType;
            currentCustomization.graphicSrc = path;

            setSelection(graphicButtons, btn);

            syncUIWithCurrentView();
            updatePriceDisplay();
        });
    });

    if (removeGraphicBtn) {
        removeGraphicBtn.addEventListener("click", () => {
            currentCustomization.graphic = "";
            currentCustomization.graphicSrc = "";
            setSelection(graphicButtons, null);
            syncUIWithCurrentView();
            updatePriceDisplay();
        });
    }

    const setPreviewMode = (use3D) => {
        is3DView = use3D;
        if (modelViewer) modelViewer.hidden = !use3D;
        if (use3D) {
            schedule3DTextureBake();
        }
        if (garment2dPreview) garment2dPreview.hidden = true;
        if (customization2DCanvas) customization2DCanvas.hidden = use3D;

        if (view2dBtn) {
            view2dBtn.classList.toggle("active", !use3D);
            view2dBtn.setAttribute("aria-pressed", String(!use3D));
        }
        if (view3dBtn) {
            view3dBtn.classList.toggle("active", use3D);
            view3dBtn.setAttribute("aria-pressed", String(use3D));
        }

        if (rotateBtn) {
            rotateBtn.disabled = false;
            rotateBtn.title = use3D ? "Toggle Auto-Rotate" : "Rotate 2D view clockwise";
            rotateBtn.setAttribute("aria-label", use3D ? "Toggle auto-rotate" : "Rotate 2D view clockwise");
            if (use3D && modelViewer) {
                rotateBtn.setAttribute("aria-pressed", String(modelViewer.hasAttribute("auto-rotate")));
            } else {
                rotateBtn.removeAttribute("aria-pressed");
            }
        }

        if (previewHint) {
            previewHint.textContent = use3D
                ? "Drag the garment or use the arrow keys. Use Rotate to toggle auto-rotation."
                : "Use Rotate or the left/right arrow keys to cycle through all 8 angles.";
        }

        if (!use3D) {
            update2DPreview();
        }
        syncUIWithCurrentView();
    };

    const rotate2DPreview = (steps) => {
        current2DDirectionIndex = (current2DDirectionIndex + steps + directions2D.length) % directions2D.length;
        update2DPreview();
        syncUIWithCurrentView();
    };

    const rotatePreview = (horizontal, vertical) => {
        if (!is3DView || !modelViewer) return;
        const orbit = typeof modelViewer.getCameraOrbit === "function"
            ? modelViewer.getCameraOrbit()
            : { theta: 0, phi: Math.PI / 2, radius: 1.7 };
        const theta = Number.isFinite(orbit.theta) ? orbit.theta : 0;
        const phi = Number.isFinite(orbit.phi) ? orbit.phi : Math.PI / 2;
        const radius = Number.isFinite(orbit.radius) ? orbit.radius : 1.7;
        const nextPhi = Math.max(0.1, Math.min(Math.PI - 0.1, phi + vertical));
        modelViewer.setAttribute("camera-orbit", `${theta + horizontal}rad ${nextPhi}rad ${radius}m`);
        modelViewer.removeAttribute("auto-rotate");
        if (rotateBtn) rotateBtn.setAttribute("aria-pressed", "false");
    };

    if (view2dBtn) view2dBtn.addEventListener("click", () => setPreviewMode(false));
    if (view3dBtn) view3dBtn.addEventListener("click", () => setPreviewMode(true));

    if (garmentContainer) {
        garmentContainer.tabIndex = 0;
        garmentContainer.setAttribute("aria-label", "Garment preview. Use arrow keys to rotate.");
        garmentContainer.addEventListener("keydown", event => {
            if (!["ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown"].includes(event.key)) return;
            event.preventDefault();
            if (!is3DView) {
                if (event.key === "ArrowLeft") rotate2DPreview(-1);
                if (event.key === "ArrowRight") rotate2DPreview(1);
                return;
            }
            const turn = Math.PI / 12;
            if (event.key === "ArrowLeft") rotatePreview(-turn, 0);
            if (event.key === "ArrowRight") rotatePreview(turn, 0);
            if (event.key === "ArrowUp") rotatePreview(0, -turn);
            if (event.key === "ArrowDown") rotatePreview(0, turn);
        });
    }

    if (rotateBtn && modelViewer) {
        rotateBtn.setAttribute("aria-pressed", String(modelViewer.hasAttribute("auto-rotate")));
        rotateBtn.addEventListener("click", () => {
            if (!is3DView) {
                rotate2DPreview(1);
                return;
            }
            const isAutoRotating = modelViewer.hasAttribute("auto-rotate");
            if (isAutoRotating) {
                modelViewer.removeAttribute("auto-rotate");
                rotateBtn.setAttribute("aria-pressed", "false");
                showToast("Auto-rotate disabled. Drag to rotate manually.");
            } else {
                modelViewer.setAttribute("auto-rotate", "");
                rotateBtn.setAttribute("aria-pressed", "true");
                showToast("Auto-rotate enabled.");
            }
        });
    }

    if (backButton) {
        backButton.addEventListener("click", () => {
            if (hasCurrentDesignChanges() && !window.confirm("Go back and discard the current design?")) return;
            resetDesignState();
            if (customizationStudio) customizationStudio.classList.add("studio-hidden");
            if (catalogView) catalogView.classList.remove("studio-hidden");
            renderCatalog();
        });
    }

    const openSavedPanel = async (tab = activeSavedTab) => {
        if (!savedPanel) return;
        activeSavedTab = tab;
        savedPanel.querySelectorAll("[data-saved-tab]").forEach(item => {
            item.classList.toggle("active", item.dataset.savedTab === activeSavedTab);
        });
        try {
            const result = await requestApi(`/api/designs?tab=${encodeURIComponent(activeSavedTab)}`);
            designHistory = result.designs;
            updateCartCount();
            renderSavedDesigns();
            savedPanel.classList.remove("studio-hidden");
        } catch (error) {
            showToast(error.message);
        }
    };

    if (saveDesignBtn) {
        saveDesignBtn.addEventListener("click", async () => {
            const summary = buildDesignSummary();
            const drawingData = drawingCanvas && !isCanvasBlank(drawingCanvas)
                ? drawingCanvas.toDataURL("image/png")
                : "";

            const design = {
                productType: currentProductType,
                size: currentSize,
                color: currentColor,
                price: summary.totalPrice,
                totalPrice: summary.totalPrice,
                customization: { ...currentCustomization },
                drawingData,
                drawingDataUrl: drawingData
            };

            try {
                const result = await requestApi("/api/designs", {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify(design)
                });
                designHistory.unshift(result.design);
                updateCartCount();
                if (saveStatusElem) {
                    saveStatusElem.textContent = "Saved to your account.";
                    saveStatusElem.setAttribute("data-state", "saved");
                }
                showToast("Design saved to your account.");
            } catch (error) {
                if (saveStatusElem) saveStatusElem.textContent = error.message;
                showToast(error.message);
            }
        });
    }

    if (loadDesignBtn) {
        loadDesignBtn.addEventListener("click", () => openSavedPanel("history"));
    }

    if (cartBtn) {
        cartBtn.addEventListener("click", () => openSavedPanel("history"));
    }

    if (closeSavedBtn && savedPanel) {
        closeSavedBtn.addEventListener("click", () => savedPanel.classList.add("studio-hidden"));
    }

    if (resetDesignBtn) {
        resetDesignBtn.addEventListener("click", () => {
            if (!window.confirm("Reset this design and remove all of its changes?")) return;
            resetDesignState();
            showToast("Design reset.");
        });
    }

    if (logoutBtn) {
        logoutBtn.addEventListener("click", async () => {
            if (!window.confirm("Log out of ThreadCraft? Any unsaved changes will be lost.")) return;
            try {
                await requestApi("/api/logout", { method: "POST" });
                window.location.replace(appUrl("index.php"));
            } catch (error) {
                showToast(error.message);
            }
        });
    }

    const alternateAttachBar = document.createElement("div");
    alternateAttachBar.id = "alternate-attachment-bar";
    alternateAttachBar.style.cssText = "display:flex;flex-wrap:wrap;gap:8px;align-items:center;margin:10px 0;padding:10px;border:1px dashed #94a3b8;border-radius:8px;background:#f8fafc;";
    const alternateTargetSelect = document.createElement("select");
    alternateTargetSelect.id = "alternate-attach-target";
    alternateTargetSelect.setAttribute("aria-label", "Select design item to attach");
    alternateTargetSelect.innerHTML = `
        <option value="text">Text (Front)</option>
        <option value="textBack">Text (Back)</option>
        <option value="graphic">Graphic</option>
        <option value="picture">Picture</option>
        <option value="drawing">Drawing</option>
    `;
    const alternateQuickTextInput = document.createElement("input");
    alternateQuickTextInput.type = "text";
    alternateQuickTextInput.id = "alternate-quick-text";
    alternateQuickTextInput.placeholder = "Quick attach text";
    alternateQuickTextInput.setAttribute("aria-label", "Quick attach text");
    const alternateFileInput = document.createElement("input");
    alternateFileInput.type = "file";
    alternateFileInput.id = "alternate-file-input";
    alternateFileInput.accept = "image/*";
    alternateFileInput.hidden = true;
    const alternateAttachBtn = document.createElement("button");
    alternateAttachBtn.type = "button";
    alternateAttachBtn.id = "alternate-attach-btn";
    alternateAttachBtn.textContent = "Attach to Active View";
    const alternatePresetGridBtn = document.createElement("button");
    alternatePresetGridBtn.type = "button";
    alternatePresetGridBtn.id = "alternate-preset-grid-btn";
    alternatePresetGridBtn.textContent = "Snap Grid (3x3)";
    const alternateClearTargetBtn = document.createElement("button");
    alternateClearTargetBtn.type = "button";
    alternateClearTargetBtn.id = "alternate-clear-target-btn";
    alternateClearTargetBtn.textContent = "Clear Item";
    alternateAttachBar.append(
        alternateTargetSelect,
        alternateQuickTextInput,
        alternateAttachBtn,
        alternatePresetGridBtn,
        alternateClearTargetBtn,
        alternateFileInput
    );
    if (configurationSection) {
        configurationSection.prepend(alternateAttachBar);
    } else if (garmentContainer && garmentContainer.parentElement) {
        garmentContainer.parentElement.insertBefore(alternateAttachBar, garmentContainer.nextSibling);
    }

    let gridSnapStepIndex = 0;
    const gridSnapCoordinates = [
        { x: 0.35, y: 0.32 },
        { x: 0.50, y: 0.32 },
        { x: 0.65, y: 0.32 },
        { x: 0.35, y: 0.48 },
        { x: 0.50, y: 0.48 },
        { x: 0.65, y: 0.48 },
        { x: 0.35, y: 0.64 },
        { x: 0.50, y: 0.64 },
        { x: 0.65, y: 0.64 }
    ];

    const attachElementAtViewportPoint = (elementId, clientX, clientY) => {
        if (!garmentContainer) return;
        const rect = garmentContainer.getBoundingClientRect();
        if (!rect.width || !rect.height) return;
        const normX = Math.max(0.05, Math.min(0.95, (clientX - rect.left) / rect.width));
        const normY = Math.max(0.12, Math.min(0.88, (clientY - rect.top) / rect.height));
        if (!currentCustomization.elementPositions || typeof currentCustomization.elementPositions !== "object"
            || Array.isArray(currentCustomization.elementPositions)) {
            currentCustomization.elementPositions = {};
        }
        currentCustomization.elementPositions[elementId] = { x: normX, y: normY };
        syncUIWithCurrentView();
        updatePriceDisplay();
    };

    const applyAlternateAttachment = (mode) => {
        const selectedType = alternateTargetSelect.value;
        if (mode === "text") {
            const textVal = alternateQuickTextInput.value.trim();
            if (!textVal) return;
            if (selectedType === "textBack") {
                currentCustomization.backText = textVal;
            } else {
                currentCustomization.text = textVal;
            }
            syncUIWithCurrentView();
            updatePriceDisplay();
            showToast("Text attached to garment.");
            return;
        }
        if (mode === "graphic") {
            const firstGraphicBtn = graphicButtons[0];
            if (firstGraphicBtn) {
                const gType = firstGraphicBtn.getAttribute("data-graphic") || "design_1";
                const gImg = firstGraphicBtn.querySelector("img");
                const gSrc = firstGraphicBtn.dataset.graphicSrc || (gImg ? gImg.getAttribute("src") : "");
                currentCustomization.graphic = gType;
                currentCustomization.graphicSrc = gSrc;
                setSelection(graphicButtons, firstGraphicBtn);
                syncUIWithCurrentView();
                updatePriceDisplay();
                showToast("Graphic attached to garment.");
            }
            return;
        }
        if (mode === "picture") {
            alternateFileInput.click();
            return;
        }
        if (mode === "drawing") {
            if (drawingCanvas && drawingCtx) {
                drawingCtx.save();
                drawingCtx.strokeStyle = "#1E232A";
                drawingCtx.lineWidth = brushSizeInput ? Number(brushSizeInput.value) || 5 : 5;
                drawingCtx.beginPath();
                drawingCtx.arc(drawingCanvas.width / 2, drawingCanvas.height / 2, 36, 0, Math.PI * 2);
                drawingCtx.stroke();
                drawingCtx.restore();
                saveDrawingState();
                syncDrawingToOverlay();
                showToast("Drawing stamp attached to garment.");
            }
        }
    };

    alternateAttachBtn.addEventListener("click", () => {
        const selectedType = alternateTargetSelect.value;
        if (selectedType === "text" || selectedType === "textBack") {
            if (alternateQuickTextInput.value.trim()) {
                applyAlternateAttachment("text");
            } else if (customTextInput && customTextInput.value.trim()) {
                currentCustomization.text = customTextInput.value;
                syncUIWithCurrentView();
                updatePriceDisplay();
                showToast("Front text attached.");
            } else {
                alternateQuickTextInput.focus();
            }
        } else if (selectedType === "graphic") {
            applyAlternateAttachment("graphic");
        } else if (selectedType === "picture") {
            applyAlternateAttachment("picture");
        } else if (selectedType === "drawing") {
            applyAlternateAttachment("drawing");
        }
    });

    alternateQuickTextInput.addEventListener("keydown", event => {
        if (event.key === "Enter") {
            event.preventDefault();
            applyAlternateAttachment("text");
        }
    });

    alternateFileInput.addEventListener("change", () => {
        const pickedFile = alternateFileInput.files && alternateFileInput.files[0];
        alternateFileInput.value = "";
        if (!pickedFile) return;
        const reader = new FileReader();
        reader.onload = () => {
            if (typeof reader.result === "string") {
                currentCustomization.customPicture = { src: reader.result };
                syncUIWithCurrentView();
                updatePriceDisplay();
                showToast("Picture attached locally to 2D and 3D preview.");
            }
        };
        reader.readAsDataURL(pickedFile);
    });

    alternatePresetGridBtn.addEventListener("click", () => {
        const selectedType = alternateTargetSelect.value;
        const spot = gridSnapCoordinates[gridSnapStepIndex % gridSnapCoordinates.length];
        gridSnapStepIndex++;
        if (garmentContainer) {
            const rect = garmentContainer.getBoundingClientRect();
            attachElementAtViewportPoint(
                selectedType,
                rect.left + rect.width * spot.x,
                rect.top + rect.height * spot.y
            );
            showToast(`Moved ${selectedType} to grid slot ${gridSnapStepIndex}.`);
        }
    });

    alternateClearTargetBtn.addEventListener("click", () => {
        const selectedType = alternateTargetSelect.value;
        if (selectedType === "text") {
            currentCustomization.text = "";
            if (customTextInput) customTextInput.value = "";
        } else if (selectedType === "textBack") {
            currentCustomization.backText = "";
            if (customTextBackInput) customTextBackInput.value = "";
        } else if (selectedType === "graphic") {
            currentCustomization.graphic = "";
            currentCustomization.graphicSrc = "";
            setSelection(graphicButtons, null);
        } else if (selectedType === "picture") {
            currentCustomization.customPicture = null;
        } else if (selectedType === "drawing" && drawingCanvas && drawingCtx) {
            drawingCtx.clearRect(0, 0, drawingCanvas.width, drawingCanvas.height);
            drawingHistory = [];
            saveDrawingState();
            syncDrawingToOverlay();
        }
        resetElementPosition(selectedType);
        syncUIWithCurrentView();
        updatePriceDisplay();
        showToast(`Cleared ${selectedType}.`);
    });

    if (garmentContainer) {
        garmentContainer.addEventListener("dblclick", event => {
            if (event.target instanceof HTMLElement && event.target.closest("button, input, select")) return;
            const selectedType = alternateTargetSelect.value;
            const hasAnyText = Boolean((currentCustomization.text || "").trim() || (currentCustomization.backText || "").trim());
            const hasGraphic = Boolean(currentCustomization.graphic && currentCustomization.graphicSrc);
            const hasPicture = Boolean(currentCustomization.customPicture && currentCustomization.customPicture.src);
            const hasDrawing = Boolean(drawingCanvas && !isCanvasBlank(drawingCanvas));

            if (selectedType === "text" && !hasAnyText) {
                currentCustomization.text = alternateQuickTextInput.value.trim() || "ThreadCraft";
            } else if (selectedType === "textBack" && !hasAnyText) {
                currentCustomization.backText = alternateQuickTextInput.value.trim() || "ThreadCraft";
            } else if (selectedType === "graphic" && !hasGraphic) {
                applyAlternateAttachment("graphic");
            } else if (selectedType === "picture" && !hasPicture) {
                alternateFileInput.click();
                return;
            } else if (selectedType === "drawing" && !hasDrawing) {
                applyAlternateAttachment("drawing");
            }
            attachElementAtViewportPoint(selectedType, event.clientX, event.clientY);
        });
    }

    setPreviewMode(true);
    updateCartCount();
    applyGarmentStyles();
    updatePriceDisplay();

    if (currentUser) {
        try {
            const result = await requestApi("/api/designs");
            designHistory = result.designs;
            updateCartCount();
        } catch (error) {
            if (saveStatusElem) saveStatusElem.textContent = error.message;
        }
    }

    if (isCustomerPage && currentUser) {
        try {
            const storedResumeState = sessionStorage.getItem(authResumeStorageKey);
            if (storedResumeState !== null) {
                const resumeState = JSON.parse(storedResumeState);
                if (!resumeState || resumeState.version !== 1 || !resumeState.design
                    || !["tshirt", "hoodie"].includes(resumeState.design.productType)) {
                    throw new Error("The design saved for sign-in could not be restored.");
                }

                sessionStorage.removeItem(authResumeStorageKey);
                if (resumeState.view && Number.isInteger(resumeState.view.directionIndex)
                    && resumeState.view.directionIndex >= 0
                    && resumeState.view.directionIndex < directions2D.length) {
                    current2DDirectionIndex = resumeState.view.directionIndex;
                }

                openSavedDesign(resumeState.design, () => {
                    if (resumeState.view && typeof resumeState.view.is3DView === "boolean") {
                        setPreviewMode(resumeState.view.is3DView);
                    }
                    if (resumeState.pendingSave && saveDesignBtn) saveDesignBtn.click();
                });
            }
        } catch (error) {
            if (saveStatusElem) saveStatusElem.textContent = error.message;
            showToast(error.message);
        }
    }

    if (isCustomerPage) {
        window.addEventListener("pageshow", async event => {
            if (!event.persisted) return;
            try {
                await requestApi("/api/me");
            } catch (error) {
                if (saveStatusElem) saveStatusElem.textContent = error.message;
            }
        });
    }
});