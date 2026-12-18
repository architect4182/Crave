import * as htmlToImage from 'html-to-image';
import { useCallback, useEffect, useRef, useState } from 'react';
import { Pressable, StyleSheet, Text, View, useWindowDimensions } from 'react-native';

import { CraveLogo } from '@/components/crave/crave-logo';
import { CraveColors } from '@/constants/crave';

const IPHONE_WIDTH = 393;
const IPHONE_HEIGHT = 852;
const SCREEN_RADIUS = 47;
const BEZEL_PADDING = 12;

type IPhonePreviewShellProps = {
  currentPath: string;
  onExitPreview: (latestPath: string) => void;
};

type FloatingToggleProps = {
  onEnterPreview: () => void;
};

export function FloatingIPhonePreviewToggle({ onEnterPreview }: FloatingToggleProps) {
  const { width } = useWindowDimensions();
  if (width < 768) return null;

  return (
    <View style={styles.floatingAnchor} pointerEvents="box-none">
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Switch to iPhone Preview"
        onPress={onEnterPreview}
        style={({ pressed }) => [styles.floatingPill, pressed && styles.pressed]}>
        <View style={styles.phoneIconGlyph}>
          <View style={styles.phoneIconNotch} />
        </View>
        <Text style={styles.floatingPillText}>iPhone Preview</Text>
      </Pressable>
    </View>
  );
}

function drawRoundedRectPath(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function paintIosChromeOnCanvas(
  ctx: CanvasRenderingContext2D,
  scale: number,
  isLightStatus: boolean
) {
  const fg = isLightStatus ? '#FFFFFF' : '#17251C';

  // Status bar time "9:41"
  ctx.save();
  if (isLightStatus) {
    ctx.shadowColor = 'rgba(0, 0, 0, 0.35)';
    ctx.shadowBlur = 4 * scale;
  }
  ctx.fillStyle = fg;
  ctx.font = `600 ${15 * scale}px -apple-system, BlinkMacSystemFont, "SF Pro Text", system-ui, sans-serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('9:41', 56 * scale, 27 * scale);

  // Signal bars (4 bars)
  const barHeights = [4.5, 7, 9.5, 12];
  barHeights.forEach((bh, idx) => {
    const bx = (306 + idx * 4.5) * scale;
    const by = (33 - bh) * scale;
    drawRoundedRectPath(ctx, bx, by, 2.8 * scale, bh * scale, 1 * scale);
    ctx.fill();
  });

  // Wi-Fi arcs
  ctx.strokeStyle = fg;
  ctx.lineWidth = 1.6 * scale;
  ctx.lineCap = 'round';
  const wx = 334 * scale;
  const wy = 31 * scale;
  [9, 5.8].forEach((radius) => {
    ctx.beginPath();
    ctx.arc(wx, wy, radius * scale, Math.PI * 1.22, Math.PI * 1.78);
    ctx.stroke();
  });
  ctx.beginPath();
  ctx.arc(wx, wy, 1.5 * scale, 0, Math.PI * 2);
  ctx.fill();

  // Battery outline + tip + fill
  const batX = 348 * scale;
  const batY = 21.5 * scale;
  const batW = 24 * scale;
  const batH = 12 * scale;
  ctx.globalAlpha = 0.45;
  ctx.lineWidth = 1.2 * scale;
  drawRoundedRectPath(ctx, batX, batY, batW, batH, 3.5 * scale);
  ctx.stroke();
  ctx.globalAlpha = 1;
  drawRoundedRectPath(ctx, batX + 2 * scale, batY + 2 * scale, 18.5 * scale, 8 * scale, 2 * scale);
  ctx.fill();
  ctx.globalAlpha = 0.5;
  drawRoundedRectPath(ctx, batX + batW + 1.2 * scale, batY + 4 * scale, 1.8 * scale, 4 * scale, 1 * scale);
  ctx.fill();
  ctx.restore();

  // Dynamic Island
  ctx.save();
  ctx.fillStyle = '#0B0D0C';
  drawRoundedRectPath(ctx, 135.5 * scale, 11 * scale, 122 * scale, 35 * scale, 17.5 * scale);
  ctx.fill();

  // Subtle camera lens inside Dynamic Island
  ctx.fillStyle = '#1C2420';
  ctx.beginPath();
  ctx.arc(238 * scale, 28.5 * scale, 5.5 * scale, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#2E4F3D';
  ctx.beginPath();
  ctx.arc(238 * scale, 28.5 * scale, 2.3 * scale, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  // Home indicator capsule
  ctx.save();
  ctx.fillStyle = 'rgba(23, 37, 28, 0.85)';
  drawRoundedRectPath(ctx, 129.5 * scale, 839 * scale, 134 * scale, 5 * scale, 2.5 * scale);
  ctx.fill();
  ctx.restore();
}

export function IPhonePreviewShell({ currentPath, onExitPreview }: IPhonePreviewShellProps) {
  const iframeRef = useRef<HTMLIFrameElement | null>(null);
  const [iframePath, setIframePath] = useState(currentPath || '/');
  const [scale, setScale] = useState(1);
  const [capturing, setCapturing] = useState(false);
  const [screenshotMessage, setScreenshotMessage] = useState<string | null>(null);

  const initialIframeSrc = useRef(
    `${currentPath && currentPath !== '/' ? currentPath : '/'}?embedded=1`
  ).current;

  const isLightStatus =
    iframePath.startsWith('/restaurant/') || iframePath.startsWith('/food/');

  useEffect(() => {
    function computeScale() {
      const topControlsSpace = 86;
      const sideMargin = 32;
      const bottomMargin = 24;
      const deviceOuterW = IPHONE_WIDTH + BEZEL_PADDING * 2;
      const deviceOuterH = IPHONE_HEIGHT + BEZEL_PADDING * 2;
      const availW = Math.max(window.innerWidth - sideMargin, 280);
      const availH = Math.max(window.innerHeight - topControlsSpace - bottomMargin, 420);
      const nextScale = Math.min(1, availW / deviceOuterW, availH / deviceOuterH);
      setScale(Number(nextScale.toFixed(3)));
    }

    computeScale();
    window.addEventListener('resize', computeScale);
    return () => window.removeEventListener('resize', computeScale);
  }, []);

  useEffect(() => {
    const interval = window.setInterval(() => {
      try {
        const path = iframeRef.current?.contentWindow?.location?.pathname;
        if (path && path !== iframePath) {
          setIframePath(path);
        }
      } catch {
        // Ignore transient navigation states
      }
    }, 300);
    return () => window.clearInterval(interval);
  }, [iframePath]);

  const handleExit = useCallback(() => {
    let latest = iframePath;
    try {
      const p = iframeRef.current?.contentWindow?.location?.pathname;
      if (p) latest = p;
    } catch {
      // fallback to tracked path
    }
    onExitPreview(latest);
  }, [iframePath, onExitPreview]);

  const handleCaptureScreenshot = useCallback(async () => {
    const iframeWin = iframeRef.current?.contentWindow;
    const iframeDoc = iframeRef.current?.contentDocument;
    if (!iframeDoc?.documentElement || capturing) return;

    setCapturing(true);
    setScreenshotMessage(null);

    try {
      await iframeDoc.fonts?.ready;

      let fontEmbedCSS = '';
      try {
        const fontEntry = iframeWin?.performance
          ?.getEntriesByType('resource')
          ?.find((entry) => entry.name.includes('MaterialSymbols'));
        if (fontEntry?.name) {
          const resp = await fetch(fontEntry.name);
          if (resp.ok) {
            const buf = await resp.arrayBuffer();
            const bytes = new Uint8Array(buf);
            let binary = '';
            const chunk = 0x8000;
            for (let i = 0; i < bytes.length; i += chunk) {
              binary += String.fromCharCode(...bytes.subarray(i, i + chunk));
            }
            const b64 = btoa(binary);
            fontEmbedCSS = `@font-face { font-family: 'MaterialSymbols_400Regular'; src: url(data:font/ttf;base64,${b64}) format('truetype'); font-weight: 400; font-style: normal; }`;
          }
        }
      } catch {
        // Fallback cleanly if font fetch fails
      }

      const pixelRatio = 2;
      const targetNode = iframeDoc.body || iframeDoc.documentElement;
      const captureOpts = {
        width: IPHONE_WIDTH,
        height: IPHONE_HEIGHT,
        canvasWidth: IPHONE_WIDTH * pixelRatio,
        canvasHeight: IPHONE_HEIGHT * pixelRatio,
        pixelRatio,
        backgroundColor: CraveColors.background,
        cacheBust: false,
        includeQueryParams: true,
        ...(fontEmbedCSS ? { fontEmbedCSS } : {}),
        fetchRequestInit: { mode: 'cors' as RequestMode, cache: 'no-cache' as RequestCache },
      };

      let appCanvas: HTMLCanvasElement;
      try {
        appCanvas = await htmlToImage.toCanvas(targetNode, captureOpts);
      } catch {
        appCanvas = await htmlToImage.toCanvas(targetNode, {
          ...captureOpts,
          skipFonts: true,
        });
      }

      const finalCanvas = document.createElement('canvas');
      finalCanvas.width = IPHONE_WIDTH * pixelRatio;
      finalCanvas.height = IPHONE_HEIGHT * pixelRatio;
      const ctx = finalCanvas.getContext('2d');
      if (!ctx) throw new Error('Canvas 2D context unavailable');

      drawRoundedRectPath(
        ctx,
        0,
        0,
        finalCanvas.width,
        finalCanvas.height,
        SCREEN_RADIUS * pixelRatio
      );
      ctx.clip();
      ctx.drawImage(appCanvas, 0, 0, finalCanvas.width, finalCanvas.height);

      paintIosChromeOnCanvas(ctx, pixelRatio, isLightStatus);

      const blob = await new Promise<Blob | null>((resolve) =>
        finalCanvas.toBlob((b) => resolve(b), 'image/png')
      );
      if (!blob) throw new Error('Failed to encode screenshot PNG');

      const routeSlug =
        iframePath === '/' ? 'home' : iframePath.replace(/^\/+/, '').replace(/[^a-z0-9-]+/gi, '-');
      const downloadUrl = URL.createObjectURL(blob);
      const anchor = document.createElement('a');
      anchor.href = downloadUrl;
      anchor.download = `crave-iphone16pro-${routeSlug}.png`;
      document.body.appendChild(anchor);
      anchor.click();
      anchor.remove();
      window.setTimeout(() => URL.revokeObjectURL(downloadUrl), 1500);

      setScreenshotMessage('Screen saved!');
      window.setTimeout(() => setScreenshotMessage(null), 2400);
    } catch {
      setScreenshotMessage('Unable to capture screen');
      window.setTimeout(() => setScreenshotMessage(null), 2600);
    } finally {
      setCapturing(false);
    }
  }, [capturing, iframePath, isLightStatus]);

  const outerWidth = IPHONE_WIDTH + BEZEL_PADDING * 2;
  const outerHeight = IPHONE_HEIGHT + BEZEL_PADDING * 2;
  const scaledWidth = Math.round(outerWidth * scale);
  const scaledHeight = Math.round(outerHeight * scale);

  return (
    <View style={styles.studioBackdrop}>
      {/* Top Studio Control Bar */}
      <View style={styles.toolbar}>
        <View style={styles.toolbarLeft}>
          <CraveLogo size={24} variant="badge" />
          <View>
            <Text style={styles.toolbarBrand}>Crave</Text>
            <Text style={styles.toolbarMeta}>iPhone 16 Pro · 393 × 852</Text>
          </View>
        </View>

        <View style={styles.toolbarRight}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Capture iPhone screen screenshot"
            disabled={capturing}
            onPress={handleCaptureScreenshot}
            style={({ pressed }) => [
              styles.screenshotBtn,
              capturing && styles.disabledBtn,
              pressed && styles.pressed,
            ]}>
            <View style={styles.cameraGlyph}>
              <View style={styles.cameraLens} />
            </View>
            <Text style={styles.screenshotBtnText}>
              {capturing ? 'Capturing...' : screenshotMessage ?? 'Screenshot'}
            </Text>
          </Pressable>

          <Pressable
            accessibilityRole="switch"
            accessibilityLabel="iPhone Preview"
            accessibilityState={{ checked: true }}
            onPress={handleExit}
            style={({ pressed }) => [styles.previewToggleActive, pressed && styles.pressed]}>
            <View style={styles.toggleDotOn} />
            <Text style={styles.previewToggleActiveText}>iPhone Preview</Text>
          </Pressable>
        </View>
      </View>

      {/* Responsive Scaled iPhone 16 Pro Stage */}
      <View style={styles.stageCenter}>
        <View style={{ width: scaledWidth, height: scaledHeight, position: 'relative' }}>
          <View
            style={[
              styles.deviceOuterWrapper,
              {
                width: outerWidth,
                height: outerHeight,
                transform: [{ scale }],
              },
            ]}>
            {/* Hardware Side Buttons */}
            <View style={styles.btnSilent} />
            <View style={styles.btnVolUp} />
            <View style={styles.btnVolDown} />
            <View style={styles.btnPower} />

            {/* Titanium Bezel */}
            <View style={styles.titaniumBezel}>
              {/* 393 x 852 Screen Glass */}
              <View style={styles.screenViewport}>
                <iframe
                  ref={iframeRef}
                  name="crave-iphone-preview"
                  title="Crave iPhone 16 Pro Preview"
                  src={initialIframeSrc}
                  style={{
                    width: IPHONE_WIDTH,
                    height: IPHONE_HEIGHT,
                    border: 'none',
                    display: 'block',
                    backgroundColor: CraveColors.background,
                  }}
                />

                {/* Simulated iOS 16 Pro Status Bar & Dynamic Island */}
                <View pointerEvents="none" style={styles.statusBarOverlay}>
                  <Text style={[styles.statusTime, isLightStatus && styles.statusTextLight]}>
                    9:41
                  </Text>

                  <View style={styles.dynamicIsland}>
                    <View style={styles.islandCameraRing}>
                      <View style={styles.islandCameraLens} />
                    </View>
                  </View>

                  <View style={styles.statusIndicators}>
                    {/* Signal */}
                    <View style={styles.signalBars}>
                      {[5, 7, 9.5, 12].map((h, i) => (
                        <View
                          key={i}
                          style={[
                            styles.signalBar,
                            { height: h, backgroundColor: isLightStatus ? '#FFFFFF' : '#17251C' },
                          ]}
                        />
                      ))}
                    </View>
                    {/* Battery */}
                    <View
                      style={[
                        styles.batteryShell,
                        { borderColor: isLightStatus ? 'rgba(255,255,255,0.55)' : 'rgba(23,37,28,0.45)' },
                      ]}>
                      <View
                        style={[
                          styles.batteryLevel,
                          { backgroundColor: isLightStatus ? '#FFFFFF' : '#17251C' },
                        ]}
                      />
                    </View>
                  </View>
                </View>

                {/* Bottom Home Indicator */}
                <View pointerEvents="none" style={styles.homeIndicatorOverlay}>
                  <View style={styles.homeIndicatorBar} />
                </View>
              </View>
            </View>
          </View>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  floatingAnchor: {
    position: 'fixed' as unknown as 'absolute',
    top: 14,
    right: 16,
    zIndex: 9999,
  },
  floatingPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 13,
    paddingVertical: 8,
    borderRadius: 999,
    backgroundColor: 'rgba(255, 255, 255, 0.94)',
    borderWidth: 1,
    borderColor: CraveColors.greenBorder,
    boxShadow: '0px 6px 18px rgba(23, 37, 28, 0.12)',
    backdropFilter: 'blur(12px)',
  } as Record<string, unknown>,
  floatingPillText: {
    color: CraveColors.ink,
    fontSize: 12.5,
    fontWeight: '700',
  },
  phoneIconGlyph: {
    width: 12,
    height: 18,
    borderRadius: 3.5,
    borderWidth: 1.6,
    borderColor: CraveColors.green,
    alignItems: 'center',
    paddingTop: 2,
  },
  phoneIconNotch: {
    width: 5,
    height: 1.8,
    borderRadius: 1,
    backgroundColor: CraveColors.green,
  },
  studioBackdrop: {
    position: 'fixed' as unknown as 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    zIndex: 99998,
    backgroundColor: '#EAF0EC',
    backgroundImage: 'radial-gradient(circle at 50% 35%, #F6FAF7 0%, #E4ECE6 100%)',
  } as Record<string, unknown>,
  toolbar: {
    width: '100%',
    maxWidth: 920,
    alignSelf: 'center',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingVertical: 14,
    gap: 12,
    flexWrap: 'wrap',
  },
  toolbarLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  toolbarBrand: {
    color: CraveColors.ink,
    fontSize: 15,
    fontWeight: '800',
  },
  toolbarMeta: {
    color: CraveColors.inkSecondary,
    fontSize: 11.5,
    fontWeight: '600',
  },
  toolbarRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  screenshotBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 999,
    backgroundColor: CraveColors.white,
    borderWidth: 1,
    borderColor: CraveColors.border,
    boxShadow: '0px 2px 8px rgba(23, 37, 28, 0.06)',
  } as Record<string, unknown>,
  screenshotBtnText: {
    color: CraveColors.ink,
    fontSize: 12.5,
    fontWeight: '700',
  },
  cameraGlyph: {
    width: 15,
    height: 12,
    borderRadius: 3,
    borderWidth: 1.5,
    borderColor: CraveColors.green,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cameraLens: {
    width: 5,
    height: 5,
    borderRadius: 2.5,
    backgroundColor: CraveColors.green,
  },
  previewToggleActive: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 999,
    backgroundColor: CraveColors.green,
    boxShadow: '0px 4px 12px rgba(33, 140, 90, 0.28)',
  } as Record<string, unknown>,
  toggleDotOn: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: CraveColors.white,
  },
  previewToggleActiveText: {
    color: CraveColors.white,
    fontSize: 12.5,
    fontWeight: '700',
  },
  disabledBtn: {
    opacity: 0.65,
  },
  pressed: {
    opacity: 0.85,
  },
  stageCenter: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingBottom: 20,
  },
  deviceOuterWrapper: {
    transformOrigin: 'top left',
    position: 'relative',
  } as Record<string, unknown>,
  titaniumBezel: {
    flex: 1,
    padding: BEZEL_PADDING,
    borderRadius: 58,
    backgroundColor: '#1E2320',
    borderWidth: 2,
    borderColor: '#48504B',
    boxShadow:
      '0px 30px 70px rgba(17, 30, 22, 0.28), 0px 8px 20px rgba(17, 30, 22, 0.14), inset 0px 0px 0px 2px #0E100F',
  } as Record<string, unknown>,
  btnSilent: {
    position: 'absolute',
    left: -3,
    top: 122,
    width: 3,
    height: 28,
    borderTopLeftRadius: 2,
    borderBottomLeftRadius: 2,
    backgroundColor: '#3D4440',
  },
  btnVolUp: {
    position: 'absolute',
    left: -3,
    top: 170,
    width: 3,
    height: 52,
    borderTopLeftRadius: 2,
    borderBottomLeftRadius: 2,
    backgroundColor: '#3D4440',
  },
  btnVolDown: {
    position: 'absolute',
    left: -3,
    top: 234,
    width: 3,
    height: 52,
    borderTopLeftRadius: 2,
    borderBottomLeftRadius: 2,
    backgroundColor: '#3D4440',
  },
  btnPower: {
    position: 'absolute',
    right: -3,
    top: 192,
    width: 3,
    height: 76,
    borderTopRightRadius: 2,
    borderBottomRightRadius: 2,
    backgroundColor: '#3D4440',
  },
  screenViewport: {
    width: IPHONE_WIDTH,
    height: IPHONE_HEIGHT,
    borderRadius: SCREEN_RADIUS,
    overflow: 'hidden',
    position: 'relative',
    backgroundColor: CraveColors.background,
  },
  statusBarOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: 54,
    paddingHorizontal: 26,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  statusTime: {
    color: CraveColors.ink,
    fontSize: 15,
    fontWeight: '600',
    width: 54,
    textAlign: 'center',
  },
  statusTextLight: {
    color: CraveColors.white,
    textShadowColor: 'rgba(0, 0, 0, 0.35)',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 3,
  },
  dynamicIsland: {
    width: 122,
    height: 35,
    borderRadius: 18,
    backgroundColor: '#0B0D0C',
    alignItems: 'flex-end',
    justifyContent: 'center',
    paddingRight: 11,
  },
  islandCameraRing: {
    width: 11,
    height: 11,
    borderRadius: 6,
    backgroundColor: '#1B231F',
    alignItems: 'center',
    justifyContent: 'center',
  },
  islandCameraLens: {
    width: 5,
    height: 5,
    borderRadius: 3,
    backgroundColor: '#2E523E',
  },
  statusIndicators: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'flex-end',
    gap: 7,
    width: 58,
  },
  signalBars: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    gap: 1.8,
    height: 12,
  },
  signalBar: {
    width: 2.6,
    borderRadius: 1,
  },
  batteryShell: {
    width: 24,
    height: 12,
    borderRadius: 3.5,
    borderWidth: 1.2,
    padding: 1.5,
    justifyContent: 'center',
  },
  batteryLevel: {
    width: '82%',
    height: '100%',
    borderRadius: 1.5,
  },
  homeIndicatorOverlay: {
    position: 'absolute',
    bottom: 8,
    left: 0,
    right: 0,
    alignItems: 'center',
  },
  homeIndicatorBar: {
    width: 134,
    height: 5,
    borderRadius: 3,
    backgroundColor: 'rgba(23, 37, 28, 0.85)',
  },
});
