import React, { useState, useRef, useEffect, useCallback } from 'react';
import * as THREE from 'three';
import { Heart, Sparkles, PartyPopper } from 'lucide-react';

interface ThankYouCharacter3DProps {
  storyTitle: string;
  authorName: string;
  language?: 'en' | 'id';
}

export const ThankYouCharacter3D: React.FC<ThankYouCharacter3DProps> = ({
  storyTitle: _storyTitle,
  authorName: _authorName,
  language = 'id',
}) => {
  const isIndo = language === 'id';

  const containerRef = useRef<HTMLDivElement>(null);
  const [isCelebrated, setIsCelebrated] = useState(false);
  const [celebrateCount, setCelebrateCount] = useState(0);
  const [speechText, setSpeechText] = useState(
    isIndo
      ? 'Terima kasih banyak sudah membaca sampai tamat! ❤️'
      : 'Thank you so much for reading until the end! ❤️'
  );

  // References for Three.js animation triggers
  const triggerCelebrateRef = useRef<(() => void) | null>(null);

  // Sound generator using Web Audio API
  const playCelebrateSound = useCallback(() => {
    try {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return;
      const ctx = new AudioCtx();
      if (ctx.state === 'suspended') {
        ctx.resume();
      }
      const notes = [523.25, 659.25, 783.99, 1046.50]; // Joyful C major chord arpeggio
      notes.forEach((freq, idx) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, ctx.currentTime + idx * 0.08);

        gain.gain.setValueAtTime(0.09, ctx.currentTime + idx * 0.08);
        gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + idx * 0.08 + 0.38);

        osc.connect(gain);
        gain.connect(ctx.destination);

        osc.start(ctx.currentTime + idx * 0.08);
        osc.stop(ctx.currentTime + idx * 0.08 + 0.4);
      });
    } catch {
      // Graceful fallback
    }
  }, []);

  // Set up Three.js 3D Scene
  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const width = 280;
    const height = 300;

    // 1. Scene, Camera, Renderer
    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
      renderer.setSize(width, height);
      renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
      renderer.shadowMap.enabled = true;
      renderer.shadowMap.type = THREE.PCFSoftShadowMap;
      container.innerHTML = '';
      container.appendChild(renderer.domElement);
    } catch {
      return;
    }

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(40, width / height, 0.1, 100);
    camera.position.set(0, 0.2, 5.2);

    // 2. Lighting Setup for rich 3D shading
    const ambientLight = new THREE.AmbientLight(0xfff7ed, 1.2);
    scene.add(ambientLight);

    const dirLight = new THREE.DirectionalLight(0xffffff, 1.5);
    dirLight.position.set(3, 5, 4);
    dirLight.castShadow = true;
    scene.add(dirLight);

    const rimLight = new THREE.DirectionalLight(0xc5a880, 0.8);
    rimLight.position.set(-3, -1, -3);
    scene.add(rimLight);

    const frontFillLight = new THREE.PointLight(0xffeedd, 0.6, 10);
    frontFillLight.position.set(0, 1, 3);
    scene.add(frontFillLight);

    // 3. Materials
    const furMat = new THREE.MeshStandardMaterial({
      color: 0xfce7dc,
      roughness: 0.45,
      metalness: 0.05,
    });
    const innerEarMat = new THREE.MeshStandardMaterial({
      color: 0xf49a9b,
      roughness: 0.6,
    });
    const sweaterMat = new THREE.MeshStandardMaterial({
      color: 0x8c3b45,
      roughness: 0.7,
      metalness: 0.05,
    });
    const scarfMat = new THREE.MeshStandardMaterial({
      color: 0xb38e5a,
      roughness: 0.5,
      metalness: 0.1,
    });
    const beretMat = new THREE.MeshStandardMaterial({
      color: 0x23201e,
      roughness: 0.6,
    });
    const eyeMat = new THREE.MeshStandardMaterial({
      color: 0x181514,
      roughness: 0.1,
      metalness: 0.2,
    });
    const eyeHighlightMat = new THREE.MeshBasicMaterial({ color: 0xffffff });
    const goldMat = new THREE.MeshStandardMaterial({
      color: 0xd4af37,
      roughness: 0.25,
      metalness: 0.8,
    });
    const cheekMat = new THREE.MeshBasicMaterial({
      color: 0xf48888,
      transparent: true,
      opacity: 0.65,
    });

    // 4. Character Root Group
    const characterGroup = new THREE.Group();
    characterGroup.position.y = -0.3;
    scene.add(characterGroup);

    // Soft Ambient Floor Shadow
    const shadowGeo = new THREE.PlaneGeometry(1.8, 0.9);
    const shadowMat = new THREE.MeshBasicMaterial({
      color: 0x23201e,
      transparent: true,
      opacity: 0.18,
    });
    const floorShadow = new THREE.Mesh(shadowGeo, shadowMat);
    floorShadow.rotation.x = -Math.PI / 2;
    floorShadow.position.y = -1.2;
    characterGroup.add(floorShadow);

    // HEAD GROUP
    const headGroup = new THREE.Group();
    headGroup.position.y = 0.55;
    characterGroup.add(headGroup);

    // Head Sphere
    const headGeo = new THREE.SphereGeometry(0.72, 32, 32);
    const head = new THREE.Mesh(headGeo, furMat);
    headGroup.add(head);

    // EARS
    const earGeo = new THREE.SphereGeometry(0.24, 24, 24);
    const innerEarGeo = new THREE.SphereGeometry(0.15, 20, 20);

    // Left Ear
    const leftEar = new THREE.Mesh(earGeo, furMat);
    leftEar.position.set(-0.52, 0.52, 0.05);
    leftEar.scale.set(1, 1, 0.6);
    const leftInnerEar = new THREE.Mesh(innerEarGeo, innerEarMat);
    leftInnerEar.position.set(-0.52, 0.52, 0.12);
    leftInnerEar.scale.set(0.9, 0.9, 0.4);
    headGroup.add(leftEar);
    headGroup.add(leftInnerEar);

    // Right Ear
    const rightEar = new THREE.Mesh(earGeo, furMat);
    rightEar.position.set(0.52, 0.52, 0.05);
    rightEar.scale.set(1, 1, 0.6);
    const rightInnerEar = new THREE.Mesh(innerEarGeo, innerEarMat);
    rightInnerEar.position.set(0.52, 0.52, 0.12);
    rightInnerEar.scale.set(0.9, 0.9, 0.4);
    headGroup.add(rightEar);
    headGroup.add(rightInnerEar);

    // BERET / WRITER'S HAT
    const beretGeo = new THREE.CylinderGeometry(0.55, 0.58, 0.16, 32);
    const beret = new THREE.Mesh(beretGeo, beretMat);
    beret.position.set(0, 0.68, -0.05);
    beret.rotation.z = -0.12;
    headGroup.add(beret);

    const beretPompomGeo = new THREE.SphereGeometry(0.08, 16, 16);
    const beretPompom = new THREE.Mesh(beretPompomGeo, goldMat);
    beretPompom.position.set(-0.05, 0.8, -0.05);
    headGroup.add(beretPompom);

    // EYES
    const eyeGeo = new THREE.SphereGeometry(0.09, 20, 20);
    const eyeHlGeo = new THREE.SphereGeometry(0.035, 12, 12);

    // Left Eye
    const leftEye = new THREE.Mesh(eyeGeo, eyeMat);
    leftEye.position.set(-0.24, 0.05, 0.65);
    const leftHl = new THREE.Mesh(eyeHlGeo, eyeHighlightMat);
    leftHl.position.set(-0.22, 0.08, 0.73);
    headGroup.add(leftEye);
    headGroup.add(leftHl);

    // Right Eye
    const rightEye = new THREE.Mesh(eyeGeo, eyeMat);
    rightEye.position.set(0.24, 0.05, 0.65);
    const rightHl = new THREE.Mesh(eyeHlGeo, eyeHighlightMat);
    rightHl.position.set(0.26, 0.08, 0.73);
    headGroup.add(rightEye);
    headGroup.add(rightHl);

    // GOLD SPECTACLES
    const glassRimGeo = new THREE.TorusGeometry(0.18, 0.022, 16, 32);
    const leftGlass = new THREE.Mesh(glassRimGeo, goldMat);
    leftGlass.position.set(-0.24, 0.05, 0.67);
    headGroup.add(leftGlass);

    const rightGlass = new THREE.Mesh(glassRimGeo, goldMat);
    rightGlass.position.set(0.24, 0.05, 0.67);
    headGroup.add(rightGlass);

    // Glasses Bridge
    const bridgeGeo = new THREE.CylinderGeometry(0.015, 0.015, 0.16, 8);
    const bridge = new THREE.Mesh(bridgeGeo, goldMat);
    bridge.rotation.z = Math.PI / 2;
    bridge.position.set(0, 0.05, 0.68);
    headGroup.add(bridge);

    // SNOUT & CHEEKS
    const muzzleGeo = new THREE.SphereGeometry(0.18, 20, 20);
    const muzzle = new THREE.Mesh(muzzleGeo, furMat);
    muzzle.position.set(0, -0.06, 0.64);
    muzzle.scale.set(1.1, 0.7, 0.8);
    headGroup.add(muzzle);

    const noseGeo = new THREE.SphereGeometry(0.045, 16, 16);
    const nose = new THREE.Mesh(noseGeo, eyeMat);
    nose.position.set(0, -0.03, 0.74);
    headGroup.add(nose);

    // Blushing Cheeks
    const cheekGeo = new THREE.SphereGeometry(0.12, 16, 16);
    const leftCheek = new THREE.Mesh(cheekGeo, cheekMat);
    leftCheek.position.set(-0.42, -0.08, 0.54);
    leftCheek.scale.set(1, 0.6, 0.4);
    headGroup.add(leftCheek);

    const rightCheek = new THREE.Mesh(cheekGeo, cheekMat);
    rightCheek.position.set(0.42, -0.08, 0.54);
    rightCheek.scale.set(1, 0.6, 0.4);
    headGroup.add(rightCheek);

    // SCARF
    const scarfGeo = new THREE.TorusGeometry(0.55, 0.14, 16, 32);
    const scarf = new THREE.Mesh(scarfGeo, scarfMat);
    scarf.rotation.x = Math.PI / 2;
    scarf.position.set(0, -0.16, 0);
    characterGroup.add(scarf);

    // Scarf dangling end
    const scarfTailGeo = new THREE.BoxGeometry(0.2, 0.45, 0.08);
    const scarfTail = new THREE.Mesh(scarfTailGeo, scarfMat);
    scarfTail.position.set(0.25, -0.4, 0.48);
    scarfTail.rotation.z = -0.2;
    characterGroup.add(scarfTail);

    // BODY (Sweater)
    const bodyGeo = new THREE.CylinderGeometry(0.45, 0.58, 0.85, 32);
    const body = new THREE.Mesh(bodyGeo, sweaterMat);
    body.position.set(0, -0.55, 0);
    characterGroup.add(body);

    // Golden Bookmark Badge on Sweater
    const badgeGeo = new THREE.BoxGeometry(0.12, 0.22, 0.04);
    const badge = new THREE.Mesh(badgeGeo, goldMat);
    badge.position.set(-0.22, -0.45, 0.5);
    characterGroup.add(badge);

    // FEET / LITTLE SHOES
    const footGeo = new THREE.SphereGeometry(0.16, 18, 18);
    const leftFoot = new THREE.Mesh(footGeo, beretMat);
    leftFoot.position.set(-0.25, -1.02, 0.1);
    leftFoot.scale.set(0.9, 0.7, 1.3);
    characterGroup.add(leftFoot);

    const rightFoot = new THREE.Mesh(footGeo, beretMat);
    rightFoot.position.set(0.25, -1.02, 0.1);
    rightFoot.scale.set(0.9, 0.7, 1.3);
    characterGroup.add(rightFoot);

    // LEFT ARM & PAW (Holding tiny book)
    const armGeo = new THREE.SphereGeometry(0.16, 16, 16);
    const leftArmGroup = new THREE.Group();
    leftArmGroup.position.set(-0.55, -0.45, 0.15);
    characterGroup.add(leftArmGroup);

    const leftArmMesh = new THREE.Mesh(armGeo, sweaterMat);
    leftArmMesh.scale.set(0.8, 1.2, 0.8);
    leftArmGroup.add(leftArmMesh);

    // Tiny 3D Book in left hand
    const bookCoverGeo = new THREE.BoxGeometry(0.32, 0.42, 0.1);
    const bookCoverMat = new THREE.MeshStandardMaterial({ color: 0x23201e, roughness: 0.5 });
    const miniBook = new THREE.Mesh(bookCoverGeo, bookCoverMat);
    miniBook.position.set(-0.08, -0.1, 0.12);
    miniBook.rotation.set(0.2, 0.3, -0.2);
    leftArmGroup.add(miniBook);

    // RIGHT ARM & WAVING PAW
    const rightArmGroup = new THREE.Group();
    rightArmGroup.position.set(0.55, -0.42, 0.15);
    characterGroup.add(rightArmGroup);

    const rightArmMesh = new THREE.Mesh(armGeo, sweaterMat);
    rightArmMesh.scale.set(0.8, 1.2, 0.8);
    rightArmGroup.add(rightArmMesh);

    const rightPaw = new THREE.Mesh(new THREE.SphereGeometry(0.11, 16, 16), furMat);
    rightPaw.position.set(0.15, 0.22, 0.12);
    rightArmGroup.add(rightPaw);

    // Gratitude Card in right paw
    const cardGeo = new THREE.BoxGeometry(0.48, 0.32, 0.02);
    const cardMat = new THREE.MeshStandardMaterial({ color: 0xfaf7f2, roughness: 0.3 });
    const gratitudeCard = new THREE.Mesh(cardGeo, cardMat);
    gratitudeCard.position.set(0.28, 0.36, 0.18);
    gratitudeCard.rotation.set(0.1, -0.2, 0.15);
    rightArmGroup.add(gratitudeCard);

    // Gold Heart on the card
    const miniHeartGeo = new THREE.SphereGeometry(0.06, 12, 12);
    const miniHeart = new THREE.Mesh(miniHeartGeo, goldMat);
    miniHeart.position.set(0.28, 0.36, 0.2);
    miniHeart.scale.set(1.2, 1, 0.6);
    rightArmGroup.add(miniHeart);

    // 5. 3D CONFETTI / SPARKLE SYSTEM
    const confettiCount = 35;
    const confettiGroup = new THREE.Group();
    scene.add(confettiGroup);

    const confettiColors = [0x8c3b45, 0xb38e5a, 0xf49a9b, 0x23201e, 0x10b981, 0xf59e0b];
    const confettiItems: {
      mesh: THREE.Mesh;
      vel: THREE.Vector3;
      rotVel: THREE.Vector3;
      baseY: number;
    }[] = [];

    for (let i = 0; i < confettiCount; i++) {
      const geo = i % 2 === 0
        ? new THREE.BoxGeometry(0.08, 0.08, 0.02)
        : new THREE.OctahedronGeometry(0.06);
      const mat = new THREE.MeshBasicMaterial({
        color: confettiColors[i % confettiColors.length],
      });
      const mesh = new THREE.Mesh(geo, mat);
      mesh.visible = false;
      confettiGroup.add(mesh);

      confettiItems.push({
        mesh,
        vel: new THREE.Vector3(
          (Math.random() - 0.5) * 0.06,
          Math.random() * 0.08 + 0.05,
          (Math.random() - 0.5) * 0.06
        ),
        rotVel: new THREE.Vector3(
          Math.random() * 0.1,
          Math.random() * 0.1,
          Math.random() * 0.1
        ),
        baseY: -0.2,
      });
    }

    // 6. Interactive Drag / Rotation Setup
    let isDragging = false;
    let prevMouseX = 0;
    let prevMouseY = 0;
    let targetRotationY = 0;
    let targetRotationX = 0;

    const onMouseDown = (e: MouseEvent) => {
      isDragging = true;
      prevMouseX = e.clientX;
      prevMouseY = e.clientY;
    };

    const onMouseMove = (e: MouseEvent) => {
      if (!isDragging) return;
      const deltaX = e.clientX - prevMouseX;
      const deltaY = e.clientY - prevMouseY;
      prevMouseX = e.clientX;
      prevMouseY = e.clientY;

      targetRotationY += deltaX * 0.012;
      targetRotationX += deltaY * 0.008;
      targetRotationX = Math.max(-0.4, Math.min(0.4, targetRotationX));
    };

    const onMouseUp = () => {
      isDragging = false;
    };

    const onTouchStart = (e: TouchEvent) => {
      if (e.touches.length === 1) {
        isDragging = true;
        prevMouseX = e.touches[0].clientX;
        prevMouseY = e.touches[0].clientY;
      }
    };

    const onTouchMove = (e: TouchEvent) => {
      if (!isDragging || e.touches.length !== 1) return;
      const deltaX = e.touches[0].clientX - prevMouseX;
      const deltaY = e.touches[0].clientY - prevMouseY;
      prevMouseX = e.touches[0].clientX;
      prevMouseY = e.touches[0].clientY;

      targetRotationY += deltaX * 0.012;
      targetRotationX += deltaY * 0.008;
      targetRotationX = Math.max(-0.4, Math.min(0.4, targetRotationX));
    };

    const onTouchEnd = () => {
      isDragging = false;
    };

    const canvas = renderer.domElement;
    canvas.addEventListener('mousedown', onMouseDown);
    window.addEventListener('mousemove', onMouseMove);
    window.addEventListener('mouseup', onMouseUp);
    canvas.addEventListener('touchstart', onTouchStart, { passive: true });
    window.addEventListener('touchmove', onTouchMove, { passive: true });
    window.addEventListener('touchend', onTouchEnd);

    // 7. Celebrate Trigger Function
    let celebrateTimer = 0;
    let isCelebratingActive = false;

    const doCelebrate = () => {
      isCelebratingActive = true;
      celebrateTimer = 0;

      // Burst confetti
      confettiItems.forEach((c) => {
        c.mesh.visible = true;
        c.mesh.position.set(0, 0.4, 0.2);
        c.vel.set(
          (Math.random() - 0.5) * 0.09,
          Math.random() * 0.09 + 0.06,
          (Math.random() - 0.5) * 0.09
        );
      });

      // Joyous pirouette
      targetRotationY += Math.PI * 2;
    };

    triggerCelebrateRef.current = doCelebrate;

    // 8. Animation Render Loop
    let clock = new THREE.Clock();
    let animId: number;

    const animate = () => {
      animId = requestAnimationFrame(animate);
      const elapsed = clock.getElapsedTime();

      // Smooth camera lerp / character rotation
      characterGroup.rotation.y += (targetRotationY - characterGroup.rotation.y) * 0.08;
      characterGroup.rotation.x += (targetRotationX - characterGroup.rotation.x) * 0.08;

      if (isCelebratingActive) {
        celebrateTimer += 0.016;

        // Joyful jumping & squashing
        const jumpHeight = Math.sin(celebrateTimer * 6) * 0.35;
        characterGroup.position.y = -0.3 + Math.max(0, jumpHeight);

        // Enthusiastic waving
        rightArmGroup.rotation.z = 0.5 + Math.sin(celebrateTimer * 14) * 0.6;
        rightArmGroup.rotation.x = Math.sin(celebrateTimer * 10) * 0.3;
        leftArmGroup.rotation.z = -0.3 - Math.sin(celebrateTimer * 12) * 0.4;

        // Head happy bobbing
        headGroup.rotation.z = Math.sin(celebrateTimer * 8) * 0.18;
        headGroup.rotation.x = -0.1 + Math.sin(celebrateTimer * 10) * 0.12;

        // Animate 3D Confetti
        confettiItems.forEach((c) => {
          c.mesh.position.add(c.vel);
          c.vel.y -= 0.0025; // gravity
          c.mesh.rotation.x += c.rotVel.x;
          c.mesh.rotation.y += c.rotVel.y;
        });

        if (celebrateTimer > 2.8) {
          isCelebratingActive = false;
          confettiItems.forEach((c) => {
            c.mesh.visible = false;
          });
        }
      } else {
        // Natural adorable idle floating & breathing
        characterGroup.position.y = -0.3 + Math.sin(elapsed * 2.2) * 0.05;
        headGroup.rotation.z = Math.sin(elapsed * 1.5) * 0.06;
        headGroup.rotation.y = Math.sin(elapsed * 1.8) * 0.08;

        // Gentle arm waving
        rightArmGroup.rotation.z = 0.3 + Math.sin(elapsed * 4.0) * 0.22;
        leftArmGroup.rotation.z = -0.15 + Math.sin(elapsed * 2.0) * 0.05;

        // Scarf tail swaying
        scarfTail.rotation.z = -0.2 + Math.sin(elapsed * 3.0) * 0.12;

        // If not dragged, slowly return toward center
        if (!isDragging) {
          targetRotationX *= 0.95;
        }
      }

      renderer.render(scene, camera);
    };

    animate();

    // Cleanup
    return () => {
      cancelAnimationFrame(animId);
      canvas.removeEventListener('mousedown', onMouseDown);
      window.removeEventListener('mousemove', onMouseMove);
      window.removeEventListener('mouseup', onMouseUp);
      canvas.removeEventListener('touchstart', onTouchStart);
      window.removeEventListener('touchmove', onTouchMove);
      window.removeEventListener('touchend', onTouchEnd);
      renderer.dispose();
      if (container.contains(renderer.domElement)) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  // Handle Celebrate Button Click
  const handleCelebrate = () => {
    setIsCelebrated(true);
    setCelebrateCount((prev) => prev + 1);

    // Trigger Three.js 3D character celebration
    triggerCelebrateRef.current?.();

    // Play chime sound
    playCelebrateSound();

    // Cute rotating thank you messages
    const indonesianMessages = [
      'Terima kasih banyaaak sudah membaca cerita ini! 💖✨',
      'Yaaay tamat! Kamu pembaca yang luar biasa! 🎉📖',
      'Senang sekali kamu membaca sampai selesai! Makasih yaa! 🥰',
      'Selamat menamatkan cerita! Semoga harimu menyenangkan! 🌟',
    ];
    const englishMessages = [
      'Thank you so much for reading until the end! 💖✨',
      'Yay finished! You are an amazing reader! 🎉📖',
      'So happy you read all the way through! Thank you! 🥰',
      'Congratulations on finishing the story! Have a wonderful day! 🌟',
    ];

    const messages = isIndo ? indonesianMessages : englishMessages;
    setSpeechText(messages[celebrateCount % messages.length]);

    setTimeout(() => {
      setIsCelebrated(false);
    }, 2800);
  };

  return (
    <div className="flex flex-col items-center justify-center my-6 select-none relative">
      {/* 1. DYNAMIC THANK YOU SPEECH BUBBLE */}
      <div className="relative mb-2 transition-all duration-300 transform z-20">
        <div
          className={`px-5 py-2.5 rounded-2xl shadow-xl flex items-center gap-2.5 text-xs sm:text-sm font-serif border transition-all duration-300 ${
            isCelebrated
              ? 'bg-[#8C3B45] text-white border-[#FAF7F2]/40 scale-105 shadow-2xl animate-bounce'
              : 'bg-[#23201E] text-[#FAF7F2] border-[#E8DFD0]/30'
          }`}
        >
          <Heart
            className={`w-4 h-4 fill-current ${
              isCelebrated ? 'text-white animate-ping' : 'text-[#8C3B45] animate-pulse'
            }`}
          />
          <span className="font-medium tracking-wide">{speechText}</span>
          <Sparkles className="w-4 h-4 text-[#B38E5A] animate-spin" style={{ animationDuration: '4s' }} />
        </div>
        {/* Bubble pointer */}
        <div
          className={`w-3.5 h-3.5 mx-auto -mt-2 rotate-45 border-r border-b transition-colors duration-300 ${
            isCelebrated
              ? 'bg-[#8C3B45] border-[#FAF7F2]/40'
              : 'bg-[#23201E] border-[#E8DFD0]/30'
          }`}
        />
      </div>

      {/* 2. REAL THREE.JS 3D WEBGL VIEWPORT */}
      <div
        ref={containerRef}
        onClick={handleCelebrate}
        className="w-[280px] h-[300px] flex items-center justify-center cursor-pointer active:cursor-grabbing hover:scale-105 transition-transform duration-200"
        title={isIndo ? 'Karakter 3D Interaktif · Klik untuk merayakan!' : 'Interactive 3D Mascot · Click to celebrate!'}
      />

      {/* 3. CELEBRATE BUTTON ONLY (NO DRAG TEXT, NO RESET BUTTON) */}
      <div className="flex items-center justify-center mt-2 z-20">
        <button
          type="button"
          onClick={handleCelebrate}
          className={`px-4 py-2 bg-[#FAF7F2] hover:bg-[#F2ECE1] text-[#23201E] border border-[#D5C9B8] hover:border-[#8C3B45] rounded-xs uppercase tracking-wider text-[11px] font-mono cursor-pointer transition-all flex items-center gap-2 shadow-sm active:scale-95 ${
            isCelebrated ? 'ring-2 ring-[#8C3B45] bg-[#F9ECEB]' : ''
          }`}
          title={isIndo ? 'Pencet untuk merayakan!' : 'Press to celebrate!'}
        >
          <PartyPopper className={`w-3.5 h-3.5 ${isCelebrated ? 'text-[#8C3B45] animate-bounce' : 'text-[#B38E5A]'}`} />
          <span className="font-semibold tracking-wider">
            Celebrate 🎉
          </span>
          <Sparkles className="w-3 h-3 text-[#B38E5A]" />
        </button>
      </div>
    </div>
  );
};
