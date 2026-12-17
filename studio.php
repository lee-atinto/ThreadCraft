<?php
require_once __DIR__ . '/bootstrap.php';
send_no_store_headers();
if (isset($_SESSION['user_id'])) {
    header('Location: customer.php');
    exit;
}
?>
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>ThreadCraft - Custom Apparel Studio</title>
    <link rel="stylesheet" href="css/style.css?v=ui-cleanup-5">
    <link rel="preconnect" href="https://fonts.googleapis.com">
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
    <link href="https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700&display=swap" rel="stylesheet">
</head>

<body>
    <header>
        <div class="header-logo">
            <img src="image/ThreadCraft (Logo).svg" alt="ThreadCraft Logo">
            <div>
                <h1>ThreadCraft</h1>
                <p>Interactive Custom Apparel Studio</p>
            </div>
        </div>

        <div class="header-auth-buttons">
            <button type="button" id="cart-btn" class="auth-link-btn cart-btn" title="Open saved designs" aria-label="My Designs">
                My Designs (<span id="cart-count" aria-hidden="true">0</span>)
            </button>
            <a href="Auth index/login.html" class="auth-link-btn login">Login</a>
            <a href="Auth index/signup.html" class="auth-link-btn register">Register</a>
        </div>
    </header>

    <noscript><div class="noscript-notice" role="status">JavaScript is required to customize and draw designs. Enable JavaScript to use the studio.</div></noscript>

    <main id="studio">
        <section id="product-catalog" class="catalog-view">
            <div class="catalog-hero-preview">
                <div class="hero-image-box">
                    <img src="image/leftimage.png" alt="Custom Clothes Showcase" id="catalog-hero-img">
                </div>
                <h3>Custom Apparel Studio</h3>
                <p>Design your unique style with custom prints, text, and freehand drawing.</p>
            </div>

            <div class="catalog-grid-container">
                <div class="product-grid">
                    <div class="product-card" data-product="tshirt">
                        <div class="product-img-wrapper">
                            <img src="image/product/2D_product_plain_white_tshirt.png" alt="Classic T-Shirt">
                        </div>
                        <div class="product-info">
                            <h3>Classic T-Shirt</h3>
                            <p class="product-price">₱350.00</p>
                            <button type="button" class="select-product-btn" data-type="tshirt">Customize</button>
                        </div>
                    </div>

                    <div class="product-card" data-product="hoodie">
                        <div class="product-img-wrapper">
                            <img src="image/product/2D_product_plain_white_hoodie.png" alt="Pullover Hoodie">
                        </div>
                        <div class="product-info">
                            <h3>Pullover Hoodie</h3>
                            <p class="product-price">₱650.00</p>
                            <button type="button" class="select-product-btn" data-type="hoodie">Customize</button>
                        </div>
                    </div>
                </div>
            </div>
        </section>

        <div id="customization-studio" class="studio-hidden">
            <section id="preview-section">
                <div id="preview-header">
                    <button type="button" id="back-to-catalog">← Back</button>
                    <h2>Apparel Preview</h2>
                </div>

                <div id="garment-viewer">
                    <div id="garment-stage">
                        <div id="garment-container" style="width: 100%; height: 450px; display: flex; justify-content: center; align-items: center; position: relative;"></div>
                        <div id="rotation-controls">
                            <div class="view-toggle" role="group" aria-label="Preview view">
                                <button type="button" id="view-2d-btn" aria-pressed="false">2D</button>
                                <button type="button" id="view-3d-btn" aria-pressed="true">3D</button>
                            </div>
                            <button type="button" id="rotate-btn" title="Toggle Auto-Rotate" aria-label="Toggle auto-rotate">
                                <img src="image/arrow.png" alt="" aria-hidden="true" width="28" height="28">
                            </button>
                        </div>
                        <p id="preview-hint">Drag the garment or use the arrow keys and rotation buttons.</p>
                    </div>
                </div>

                <div id="price-display">
                    <p>Current Price:</p>
                    <strong id="current-price">₱350.00</strong>
                </div>
            </section>

            <section id="customize">
                <h2>Customize Your Apparel</h2>

                <section id="size-selector">
                    <h3>1. Choose Size</h3>
                    <div class="size-options">
                        <button type="button" class="size-card-btn active" data-size="S" aria-pressed="true"><span>S</span></button>
                        <button type="button" class="size-card-btn" data-size="M" aria-pressed="false"><span>M</span></button>
                        <button type="button" class="size-card-btn" data-size="L" aria-pressed="false"><span>L</span></button>
                        <button type="button" class="size-card-btn" data-size="XL" aria-pressed="false"><span>XL</span></button>
                        <button type="button" class="size-card-btn" data-size="2XL" aria-pressed="false"><span>2XL</span></button>
                    </div>
                    <input type="hidden" name="size" id="selected-size" value="S">
                </section>

                <section id="color-selector">
                    <h3>2. Choose Fabric Color</h3>
                    <div id="color-palette">
                        <button type="button" class="color-option" data-color="black" aria-pressed="false">Black</button>
                        <button type="button" class="color-option active" data-color="white" aria-pressed="true">White</button>
                        <button type="button" class="color-option" data-color="red" aria-pressed="false">Red</button>
                        <button type="button" class="color-option" data-color="blue" aria-pressed="false">Blue</button>
                        <button type="button" class="color-option" data-color="green" aria-pressed="false">Green</button>
                        <button type="button" class="color-option" data-color="yellow" aria-pressed="false">Yellow</button>
                        <button type="button" class="color-option" data-color="purple" aria-pressed="false">Purple</button>
                        <button type="button" class="color-option" data-color="pink" aria-pressed="false">Pink</button>
                        <button type="button" class="color-option" data-color="orange" aria-pressed="false">Orange</button>
                        <button type="button" class="color-option" data-color="navy" aria-pressed="false">Navy</button>
                        <button type="button" class="color-option" data-color="gray" aria-pressed="false">Gray</button>
                        <button type="button" class="color-option" data-color="brown" aria-pressed="false">Brown</button>
                        <button type="button" class="color-option" data-color="beige" aria-pressed="false">Beige</button>
                    </div>
                </section>

                <section id="text-customization">
                    <h3>3. Add Custom Text</h3>
                    <label for="custom-text">Front text:</label>
                    <input type="text" id="custom-text" name="custom-text" placeholder="Enter your design text" maxlength="30">
                    <output id="custom-text-counter" for="custom-text" aria-live="polite">0 / 30 characters</output>
                    <label for="custom-text-back">Back text:</label>
                    <input type="text" id="custom-text-back" name="custom-text-back" placeholder="Enter back-side text" maxlength="30">
                    <output id="custom-text-back-counter" for="custom-text-back" aria-live="polite">0 / 30 characters</output>
                    <label for="text-color">Text Color:</label>
                    <input type="color" id="text-color" value="#1e232a">
                    <label for="text-size">Text Size: <output id="text-size-value" for="text-size" aria-live="polite">28 px</output></label>
                    <input type="range" id="text-size" min="14" max="48" value="28">
                    <label for="text-position">Front text position:</label>
                    <select id="text-position">
                        <option value="center">Center</option>
                        <option value="top">Top</option>
                        <option value="bottom">Bottom</option>
                    </select>
                    <label for="back-text-position">Back text position:</label>
                    <select id="back-text-position">
                        <option value="center">Center</option>
                        <option value="top">Top</option>
                        <option value="bottom">Bottom</option>
                    </select>
                </section>

                <section id="graphic-selector">
                    <h3>4. Add Graphic</h3>
                    <div class="graphic-cards-container">
                        <button type="button" class="graphic-option pattern-card-btn" data-graphic="design_1" aria-pressed="false">
                            <img src="image/graphic/graphic_design_1.png" alt="Design 1">
                            <span>Design 1</span>
                        </button>
                        <button type="button" class="graphic-option pattern-card-btn" data-graphic="design_2" aria-pressed="false">
                            <img src="image/graphic/graphic_design_2.png" alt="Design 2">
                            <span>Design 2</span>
                        </button>
                        <button type="button" class="graphic-option pattern-card-btn" data-graphic="design_3" aria-pressed="false">
                            <img src="image/graphic/Futuristic Sneakers.png" alt="Design 3">
                            <span>Design 3</span>
                        </button>
                    </div>
                    <label for="graphic-position">Graphic position:</label>
                    <select id="graphic-position">
                        <option value="center">Center</option>
                        <option value="top">Top</option>
                        <option value="bottom">Bottom</option>
                    </select>
                    <div id="custom-picture-section">
                        <h4>Add Custom Picture</h4>
                        <input type="file" id="custom-picture-input" accept=".jpg,.jpeg,.png,image/jpeg,image/png" hidden>
                        <button type="button" id="upload-custom-picture">Choose Picture</button>
                        <button type="button" id="remove-custom-picture" hidden>Remove Picture</button>
                        <p>JPG or PNG only. Maximum file size: 2 MB.</p>
                        <p>Your picture is stored on the server and can only be viewed by your account.</p>
                        <p>Only upload images you have the right to use. Do not upload copyrighted or inappropriate images.</p>
                        <p id="custom-picture-error" role="alert" aria-live="polite"></p>
                        <p id="custom-picture-notice" role="status" aria-live="polite"></p>
                        <div id="custom-picture-progress" hidden>
                            <progress id="custom-picture-progress-bar" max="100" value="0"></progress>
                            <span id="custom-picture-progress-label">Preparing 0%</span>
                        </div>
                    </div>
                    <button type="button" id="remove-graphic">Remove Graphic</button>
                </section>

                <section id="drawing">
                    <h3>5. Freehand Drawing Studio</h3>
                    <div id="drawing-tools">
                        <label for="brush-size">Brush Size: <output id="brush-size-value" for="brush-size" aria-live="polite">5 px</output></label>
                        <input type="range" id="brush-size" min="1" max="30" value="5">
                        <button type="button" id="clear-drawing" class="drawing-tool-btn">Clear</button>
                        <button type="button" id="undo-drawing" class="drawing-tool-btn">Undo</button>
                    </div>
                    <canvas id="drawing-canvas" width="350" height="200" tabindex="0" aria-label="Drawing area. Focus here and use the arrow keys to draw."></canvas>
                </section>

                <section id="pricing">
                    <h3>6. Price Breakdown</h3>
                    <div id="price-breakdown">
                        <p>Base Apparel: <span id="base-price">₱350.00</span></p>
                        <p>Size: <span id="size-price">₱0.00</span></p>
                        <p>Color: <span id="color-price">₱0.00</span></p>
                        <p>Custom Text: <span id="text-price">₱0.00</span></p>
                        <p>Graphic Print: <span id="graphic-price">₱0.00</span></p>
                        <hr>
                        <p><strong>Total: <span id="total-price">₱350.00</span></strong></p>
                    </div>
                </section>

                <section id="configuration">
                    <h3>7. Design Configuration</h3>
                    <button type="button" id="save-design">Save Design</button>
                    <p id="save-status" role="status" aria-live="polite"></p>
                    <button type="button" id="load-design">Load Saved Design</button>
                    <button type="button" id="reset-design">Reset Design</button>
                </section>
            </section>
        </div>
    </main>

    <div id="saved-panel" class="studio-hidden" style="position:fixed; top:0; left:0; width:100%; height:100%; background:rgba(0,0,0,0.5); display:flex; justify-content:center; align-items:center; z-index:1000;">
        <div style="background:#FDFBF7; padding:30px; border-radius:12px; width:400px; max-height:80vh; overflow-y:auto; position:relative;">
            <div class="saved-panel-header">
                <h3>My Saved Designs</h3>
                <button type="button" id="close-saved" aria-label="Close saved designs">&times;</button>
            </div>
            <div id="saved-list" style="margin-top:15px;"></div>
        </div>
    </div>

    <div id="toast"></div>
    <footer id="accessibility">
        <h2>Accessibility & Fallback</h2>
        <p>ThreadCraft uses interactive visual controls to make apparel customization easier and more accessible.</p>
        <p><a href="https://github.com/beduyajewelanne/threadcraft" target="_blank" rel="noopener noreferrer">Source Code</a></p>
        <p><a href="licenses.php">Licenses</a></p>
    </footer>
</body>
<script type="module" src="https://unpkg.com/@google/model-viewer@4.4.0/dist/model-viewer.min.js"></script>
<script src="index.js?v=iss-05-10-12"></script>
</html>
