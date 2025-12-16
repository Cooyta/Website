import React, { useRef, useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Camera, RotateCcw, Maximize, Minimize, Zap } from 'lucide-react';
import { toast } from 'sonner';

// WebXR type declarations
declare global {
  interface Navigator {
    xr?: {
      isSessionSupported: (mode: string) => Promise<boolean>;
      requestSession: (mode: string, options: XRSessionInit) => Promise<XRSession>;
    };
  }

  class XRWebGLLayer {
    constructor(session: XRSession, gl: WebGLRenderingContext);
  }
}

interface XRSessionInit {
  requiredFeatures?: string[];
  optionalFeatures?: string[];
}

interface XRHitTestResult {
  getPose: (referenceSpace: XRReferenceSpace) => XRPose | null;
}

interface XRFrame {
  getHitTestResults: (source: XRHitTestSource) => XRHitTestResult[];
}

interface XRRigidTransform {
  matrix: Float32Array;
}

interface XRPose {
  transform: XRRigidTransform;
}

// eslint-disable-next-line @typescript-eslint/no-empty-object-type
interface XRReferenceSpace {}

// eslint-disable-next-line @typescript-eslint/no-empty-object-type
interface XRHitTestSource {}

interface XRSession {
  updateRenderState: (state: { baseLayer: XRWebGLLayer }) => void;
  requestReferenceSpace: (type: string) => Promise<XRReferenceSpace>;
  requestHitTestSource: (options: { space: XRReferenceSpace }) => Promise<XRHitTestSource>;
  requestAnimationFrame: (callback: (time: number, frame: XRFrame) => void) => void;
}

interface ARVisualizationProps {
  productId: string;
  productName: string;
  modelUrl?: string; // 3D model URL (GLTF/GLB)
  imageUrl?: string; // Fallback 2D image
  dimensions?: {
    width: number;
    height: number;
    depth: number;
  };
  className?: string;
}

export const ARVisualization: React.FC<ARVisualizationProps> = ({
  productId,
  productName,
  modelUrl,
  imageUrl,
  dimensions,
  className
}) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [isARSupported, setIsARSupported] = useState(false);
  const [isARActive, setIsARActive] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    // Check for WebXR support
    const checkARSupport = async () => {
      if ('xr' in navigator) {
        try {
          const supported = await navigator.xr!.isSessionSupported('immersive-ar');
          setIsARSupported(supported);
        } catch (error) {
          console.log('WebXR not supported:', error);
          setIsARSupported(false);
        }
      }
    };

    checkARSupport();
  }, []);

  const startARSession = async () => {
    if (!isARSupported) {
      toast.error('AR is not supported on this device');
      return;
    }

    try {
      setLoading(true);

      // Request AR session
      const session = await navigator.xr!.requestSession('immersive-ar', {
        requiredFeatures: ['hit-test'],
        optionalFeatures: ['dom-overlay']
      } as XRSessionInit);

      // Set up AR session
      const canvas = canvasRef.current;
      if (canvas) {
        const ctx = canvas.getContext('webgl');
        if (ctx) {
          // Initialize WebGL context for AR
          await setupARRendering(session, ctx);
          setIsARActive(true);
          toast.success('AR session started! Point your camera at a surface.');
        }
      }
    } catch (error) {
      console.error('Failed to start AR session:', error);
      toast.error('Failed to start AR session. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const setupARRendering = async (session: XRSession, gl: WebGLRenderingContext) => {
    // WebXR session setup
    session.updateRenderState({
      baseLayer: new XRWebGLLayer(session, gl)
    });

    // Hit test source for surface detection
    const referenceSpace = await session.requestReferenceSpace('local');
    const hitTestSource = await session.requestHitTestSource({
      space: referenceSpace
    });

    // Animation frame loop
    const renderFrame = (time: number, frame: XRFrame) => {
      session.requestAnimationFrame(renderFrame);

      // Get hit test results
      const hitTestResults = frame.getHitTestResults(hitTestSource);

      if (hitTestResults.length > 0) {
        const hit = hitTestResults[0];
        const pose = hit.getPose(referenceSpace);

        if (pose) {
          // Render product at hit location
          renderProductAtPose(gl, pose.transform);
        }
      }
    };

    session.requestAnimationFrame(renderFrame);
  };

  const renderProductAtPose = (gl: WebGLRenderingContext, transform: XRRigidTransform) => {
    // Basic rendering logic - in production, use Three.js or similar
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);

    // Simple placeholder rendering
    // In production: load and render 3D model at transform position
    const vertices = new Float32Array([
      -0.5, -0.5, 0.0,
       0.5, -0.5, 0.0,
       0.0,  0.5, 0.0
    ]);

    // Set up shaders and render
    // This is a simplified example - production would use proper 3D rendering
  };

  const stopARSession = () => {
    setIsARActive(false);
    toast.info('AR session ended');
  };

  const toggleFullscreen = () => {
    if (!document.fullscreenElement) {
      canvasRef.current?.requestFullscreen();
      setIsFullscreen(true);
    } else {
      document.exitFullscreen();
      setIsFullscreen(false);
    }
  };

  const resetView = () => {
    // Reset AR camera/view
    toast.info('View reset');
  };

  if (!isARSupported && !modelUrl) {
    return (
      <Card className={className}>
        <CardContent className="p-6 text-center">
          <Camera className="h-12 w-12 mx-auto mb-4 text-muted-foreground" />
          <h3 className="text-lg font-semibold mb-2">AR Visualization</h3>
          <p className="text-muted-foreground mb-4">
            AR visualization is not supported on this device.
          </p>
          {imageUrl && (
            <div className="relative">
              <img
                src={imageUrl}
                alt={productName}
                className="w-full h-48 object-cover rounded-lg"
              />
              <Badge className="absolute top-2 right-2">
                2D Preview
              </Badge>
            </div>
          )}
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className={className}>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Camera className="h-5 w-5" />
          AR Visualization
          {isARSupported && (
            <Badge variant="secondary" className="ml-auto">
              <Zap className="h-3 w-3 mr-1" />
              AR Ready
            </Badge>
          )}
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* AR Canvas */}
        <div className="relative">
          <canvas
            ref={canvasRef}
            className={`w-full h-64 bg-black rounded-lg ${
              isARActive ? 'block' : 'hidden'
            }`}
            style={{ display: isARActive ? 'block' : 'none' }}
          />

          {/* Fallback Image */}
          {!isARActive && imageUrl && (
            <div className="relative">
              <img
                src={imageUrl}
                alt={productName}
                className="w-full h-64 object-cover rounded-lg"
              />
              <div className="absolute inset-0 bg-black/50 rounded-lg flex items-center justify-center">
                <div className="text-center text-white">
                  <Camera className="h-8 w-8 mx-auto mb-2" />
                  <p className="text-sm">AR Preview</p>
                </div>
              </div>
            </div>
          )}

          {/* AR Controls */}
          {isARActive && (
            <div className="absolute top-2 right-2 flex gap-2">
              <Button
                size="sm"
                variant="secondary"
                onClick={resetView}
              >
                <RotateCcw className="h-4 w-4" />
              </Button>
              <Button
                size="sm"
                variant="secondary"
                onClick={toggleFullscreen}
              >
                {isFullscreen ? (
                  <Minimize className="h-4 w-4" />
                ) : (
                  <Maximize className="h-4 w-4" />
                )}
              </Button>
            </div>
          )}
        </div>

        {/* Product Info */}
        {dimensions && (
          <div className="grid grid-cols-3 gap-4 text-center">
            <div>
              <p className="text-2xl font-bold">{dimensions.width}"</p>
              <p className="text-sm text-muted-foreground">Width</p>
            </div>
            <div>
              <p className="text-2xl font-bold">{dimensions.height}"</p>
              <p className="text-sm text-muted-foreground">Height</p>
            </div>
            <div>
              <p className="text-2xl font-bold">{dimensions.depth}"</p>
              <p className="text-sm text-muted-foreground">Depth</p>
            </div>
          </div>
        )}

        {/* Action Buttons */}
        <div className="flex gap-2">
          {isARSupported && (
            <Button
              onClick={isARActive ? stopARSession : startARSession}
              disabled={loading}
              className="flex-1"
            >
              {loading ? (
                'Starting AR...'
              ) : isARActive ? (
                'Stop AR'
              ) : (
                <>
                  <Camera className="h-4 w-4 mr-2" />
                  Try in AR
                </>
              )}
            </Button>
          )}

          {modelUrl && (
            <Button variant="outline" asChild>
              <a href={modelUrl} download>
                Download 3D Model
              </a>
            </Button>
          )}
        </div>

        {/* Instructions */}
        {isARActive && (
          <div className="bg-blue-50 dark:bg-blue-950 p-3 rounded-lg">
            <p className="text-sm text-blue-800 dark:text-blue-200">
              <strong>Instructions:</strong> Move your device to scan surfaces.
              Tap to place the {productName.toLowerCase()}.
            </p>
          </div>
        )}
      </CardContent>
    </Card>
  );
};