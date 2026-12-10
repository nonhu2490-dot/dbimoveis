import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { ChevronLeft, ChevronRight, Compass, Image as ImageIcon, X } from 'lucide-react';
import { PhotoAsset } from '../types/realestate';

interface VirtualTourModalProps {
  open: boolean;
  onClose: () => void;
  title: string;
  photos: PhotoAsset[];
  tour360Url?: string;
  model3dUrl?: string;
}

export const VirtualTourModal: React.FC<VirtualTourModalProps> = ({
  open,
  onClose,
  title,
  photos,
  tour360Url,
  model3dUrl,
}) => {
  const [mode, setMode] = useState<'fotos' | '360' | '3d'>(
    tour360Url ? '360' : 'fotos'
  );
  const [index, setIndex] = useState(0);
  const canvasHostRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open || mode !== '360' || !tour360Url || !canvasHostRef.current) return;

    const host = canvasHostRef.current;
    const width = host.clientWidth || 800;
    const height = host.clientHeight || 500;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(75, width / height, 0.1, 1100);
    camera.position.set(0, 0, 0.1);

    const renderer = new THREE.WebGLRenderer({ antialias: true });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    host.innerHTML = '';
    host.appendChild(renderer.domElement);

    const geometry = new THREE.SphereGeometry(500, 60, 40);
    geometry.scale(-1, 1, 1);

    const textureLoader = new THREE.TextureLoader();
    textureLoader.setCrossOrigin('anonymous');
    const texture = textureLoader.load(tour360Url);
    texture.colorSpace = THREE.SRGBColorSpace;
    const material = new THREE.MeshBasicMaterial({ map: texture });
    const sphere = new THREE.Mesh(geometry, material);
    scene.add(sphere);

    let isDragging = false;
    let lon = 0;
    let lat = 0;
    let startX = 0;
    let startY = 0;
    let startLon = 0;
    let startLat = 0;
    let rafId = 0;

    const onPointerDown = (e: PointerEvent) => {
      isDragging = true;
      startX = e.clientX;
      startY = e.clientY;
      startLon = lon;
      startLat = lat;
    };

    const onPointerMove = (e: PointerEvent) => {
      if (!isDragging) return;
      lon = (startX - e.clientX) * 0.15 + startLon;
      lat = Math.max(-85, Math.min(85, (e.clientY - startY) * 0.15 + startLat));
    };

    const onPointerUp = () => {
      isDragging = false;
    };

    const domEl = renderer.domElement;
    domEl.addEventListener('pointerdown', onPointerDown);
    window.addEventListener('pointermove', onPointerMove);
    window.addEventListener('pointerup', onPointerUp);

    const animate = () => {
      rafId = requestAnimationFrame(animate);
      const phi = THREE.MathUtils.degToRad(90 - lat);
      const theta = THREE.MathUtils.degToRad(lon);
      const target = new THREE.Vector3(
        500 * Math.sin(phi) * Math.cos(theta),
        500 * Math.cos(phi),
        500 * Math.sin(phi) * Math.sin(theta)
      );
      camera.lookAt(target);
      renderer.render(scene, camera);
    };
    animate();

    return () => {
      cancelAnimationFrame(rafId);
      domEl.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', onPointerUp);
      geometry.dispose();
      material.dispose();
      texture.dispose();
      renderer.dispose();
    };
  }, [open, mode, tour360Url]);

  if (!open) return null;

  const currentPhoto = photos[index];

  return (
    <div
      className="fixed inset-0 z-50 bg-white/95 backdrop-blur-md flex flex-col"
      role="dialog"
      aria-modal="true"
      aria-label={`Visita Virtual — ${title}`}
    >
      <div className="border-b border-gray-200 px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
        <div className="min-w-0">
          <p className="text-[11px] font-semibold uppercase tracking-wider text-[#B91C1C]">
            Visita Virtual Real
          </p>
          <p className="text-sm font-bold text-[#1F2937] truncate">{title}</p>
        </div>

        <div className="flex items-center gap-2">
          {photos.length > 0 && (
            <button
              type="button"
              onClick={() => setMode('fotos')}
              className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full text-xs font-semibold cursor-pointer ${
                mode === 'fotos'
                  ? 'bg-[#B91C1C] text-white'
                  : 'bg-[#F7F8FA] text-gray-700'
              }`}
            >
              <ImageIcon className="w-3.5 h-3.5" />
              <span>Tour Fotográfico</span>
            </button>
          )}
          {tour360Url && (
            <button
              type="button"
              onClick={() => setMode('360')}
              className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full text-xs font-semibold cursor-pointer ${
                mode === '360'
                  ? 'bg-[#B91C1C] text-white'
                  : 'bg-[#F7F8FA] text-gray-700'
              }`}
            >
              <Compass className="w-3.5 h-3.5" />
              <span>Panorâmica 360°</span>
            </button>
          )}
          {model3dUrl && (
            <button
              type="button"
              onClick={() => setMode('3d')}
              className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full text-xs font-semibold cursor-pointer ${
                mode === '3d'
                  ? 'bg-[#B91C1C] text-white'
                  : 'bg-[#F7F8FA] text-gray-700'
              }`}
            >
              <span>Modelo 3D</span>
            </button>
          )}
          <button
            type="button"
            onClick={onClose}
            className="w-10 h-10 rounded-full border border-gray-200 flex items-center justify-center text-gray-600 hover:border-[#B91C1C] cursor-pointer"
            aria-label="Fechar visita virtual"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      </div>

      <div className="flex-1 relative overflow-hidden bg-[#F7F8FA] flex items-center justify-center p-4">
        {mode === '360' && tour360Url ? (
          <div className="w-full h-full max-w-6xl rounded-3xl overflow-hidden border border-gray-200 relative">
            <div ref={canvasHostRef} className="w-full h-full cursor-grab active:cursor-grabbing" />
            <div className="absolute bottom-4 left-1/2 -translate-x-1/2 px-4 py-2 rounded-full bg-white/90 text-xs font-semibold text-gray-700 shadow">
              Arraste para girar a vista 360°
            </div>
          </div>
        ) : mode === '3d' && model3dUrl ? (
          <div className="max-w-lg rounded-3xl bg-white border border-gray-200 p-8 text-center">
            <p className="text-sm font-semibold text-[#1F2937] mb-2">
              Arquivo de Modelo 3D disponível
            </p>
            <p className="text-xs text-gray-500 mb-4 break-all">{model3dUrl}</p>
            <a
              href={model3dUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-block px-5 py-2.5 rounded-full bg-[#B91C1C] text-white text-xs font-semibold uppercase tracking-wider"
            >
              Abrir modelo 3D
            </a>
          </div>
        ) : currentPhoto ? (
          <div className="w-full h-full max-w-5xl flex flex-col items-center justify-center gap-4">
            <div className="relative flex-1 w-full flex items-center justify-center overflow-hidden rounded-3xl bg-white border border-gray-200">
              <img
                src={currentPhoto.publicUrl || currentPhoto.originalUrl}
                alt={currentPhoto.roomLabel || title}
                referrerPolicy="no-referrer"
                className="max-h-full max-w-full object-contain"
              />
              {currentPhoto.roomLabel && (
                <span className="absolute top-4 left-4 px-4 py-1.5 rounded-full bg-white/90 text-xs font-bold uppercase tracking-wider text-[#1F2937] border border-gray-200">
                  {currentPhoto.roomLabel}
                </span>
              )}
              {photos.length > 1 && (
                <>
                  <button
                    type="button"
                    onClick={() =>
                      setIndex((prev) => (prev - 1 + photos.length) % photos.length)
                    }
                    className="absolute left-3 top-1/2 -translate-y-1/2 w-11 h-11 rounded-full bg-white/90 border border-gray-200 flex items-center justify-center text-gray-700 hover:border-[#B91C1C] cursor-pointer"
                    aria-label="Ambiente anterior"
                  >
                    <ChevronLeft className="w-5 h-5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setIndex((prev) => (prev + 1) % photos.length)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 w-11 h-11 rounded-full bg-white/90 border border-gray-200 flex items-center justify-center text-gray-700 hover:border-[#B91C1C] cursor-pointer"
                    aria-label="Próximo ambiente"
                  >
                    <ChevronRight className="w-5 h-5" />
                  </button>
                </>
              )}
            </div>
            <div className="flex items-center gap-2 overflow-x-auto max-w-full pb-1">
              {photos.map((p, idx) => (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => setIndex(idx)}
                  className={`shrink-0 px-3.5 py-2 rounded-full text-xs font-semibold border transition cursor-pointer ${
                    idx === index
                      ? 'bg-[#B91C1C] text-white border-[#B91C1C]'
                      : 'bg-white text-gray-600 border-gray-200'
                  }`}
                >
                  {p.roomLabel || `Ambiente ${idx + 1}`}
                </button>
              ))}
            </div>
          </div>
        ) : null}
      </div>
    </div>
  );
};
