"use client";

import React, { useEffect, useRef } from "react";
import { useTheme } from "next-themes";

interface Particle {
	x: number;
	y: number;
	size: number;
	speedX: number;
	speedY: number;
}

const PARTICLE_COUNT = 100;
const CONNECTION_DISTANCE = 150;
const MOUSE_RADIUS = 150;

export function ParticleBackground() {
	const canvasRef = useRef<HTMLCanvasElement | null>(null);
	const animationRef = useRef<number | null>(null);
	const particlesRef = useRef<Particle[]>([]);
	const mouseRef = useRef<{ x: number | null; y: number | null }>({ x: null, y: null });
	const { theme } = useTheme();

	useEffect(() => {
		const canvas = canvasRef.current;
		if (!canvas) return;

		const ctx = canvas.getContext("2d");
		if (!ctx) return;

		// Initialize canvas dimensions and particles
		const initCanvas = () => {
			canvas.width = window.innerWidth;
			canvas.height = window.innerHeight;
			particlesRef.current = createParticles(canvas);
		};

		// Create particles based on canvas size
		const createParticles = (canvas: HTMLCanvasElement): Particle[] => {
			const count = Math.min(Math.floor(canvas.width / 20), PARTICLE_COUNT);
			return Array.from({ length: count }, () => ({
				x: Math.random() * canvas.width,
				y: Math.random() * canvas.height,
				size: Math.random() * 2 + 0.5,
				speedX: Math.random() * 0.5 - 0.25,
				speedY: Math.random() * 0.5 - 0.25,
			}));
		};

		// Handle mouse movement
		const handleMouseMove = (e: MouseEvent) => {
			mouseRef.current = { x: e.x, y: e.y };
		};

		// Handle window resize
		const handleResize = () => {
			initCanvas();
		};

		// Animation loop
		const animate = () => {
			ctx.clearRect(0, 0, canvas.width, canvas.height);

			const isDark = theme === "dark";
			const particleColor = isDark ? "rgba(255, 255, 255, 0.5)" : "rgba(0, 0, 0, 0.2)";
			const connectionColor = isDark ? "rgba(255, 255, 255, 0.2)" : "rgba(0, 0, 0, 0.1)";

			const particles = particlesRef.current;
			const mousePosition = mouseRef.current;

			// Update and draw each particle
			for (let i = 0; i < particles.length; i++) {
				const particle = particles[i];
				if (!particle) continue;

				// Mouse interaction
				if (mousePosition.x !== null && mousePosition.y !== null) {
					const dx = particle.x - mousePosition.x;
					const dy = particle.y - mousePosition.y;
					const distance = Math.sqrt(dx * dx + dy * dy);

					if (distance < MOUSE_RADIUS) {
						const force = (MOUSE_RADIUS - distance) / MOUSE_RADIUS;
						particle.x += (dx / distance) * force * 2;
						particle.y += (dy / distance) * force * 2;
					}
				}

				// Move particles
				particle.x += particle.speedX;
				particle.y += particle.speedY;

				// Wrap around edges
				if (particle.x > canvas.width) particle.x = 0;
				else if (particle.x < 0) particle.x = canvas.width;

				if (particle.y > canvas.height) particle.y = 0;
				else if (particle.y < 0) particle.y = canvas.height;

				// Draw particle
				ctx.beginPath();
				ctx.arc(particle.x, particle.y, particle.size, 0, Math.PI * 2);
				ctx.fillStyle = particleColor;
				ctx.fill();

				// Draw connections
				for (let j = i + 1; j < particles.length; j++) {
					const particle2 = particles[j];
					if (!particle2) continue;

					const dx = particle.x - particle2.x;
					const dy = particle.y - particle2.y;
					const distance = Math.sqrt(dx * dx + dy * dy);

					if (distance < CONNECTION_DISTANCE) {
						const opacity = 1 - distance / CONNECTION_DISTANCE;
						ctx.beginPath();
						ctx.moveTo(particle.x, particle.y);
						ctx.lineTo(particle2.x, particle2.y);
						ctx.strokeStyle = connectionColor.replace("0.2", opacity.toString());
						ctx.lineWidth = 1;
						ctx.stroke();
					}
				}
			}

			animationRef.current = requestAnimationFrame(animate);
		};

		// Initialize and start animation
		initCanvas();
		window.addEventListener("resize", handleResize);
		window.addEventListener("mousemove", handleMouseMove);
		animate();

		// Cleanup
		return () => {
			if (animationRef.current) {
				cancelAnimationFrame(animationRef.current);
			}
			window.removeEventListener("resize", handleResize);
			window.removeEventListener("mousemove", handleMouseMove);
		};
	}, [theme]); // Only re-run effect when theme changes

	return (
		<canvas
			ref={canvasRef}
			className="fixed inset-0 pointer-events-none z-0"
			aria-hidden="true"
		/>
	);
}
