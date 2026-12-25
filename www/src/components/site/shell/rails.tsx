'use client';

import { useEffect, useRef } from 'react';

// This many rails. One in seven is a main line, with trains.
const count = 42;
const every = 7;
// Where the rails meet, as a share of the width and height, how far they stay
// together on each side of it, and the room between two of them there.
const meetX = 0.5;
const meetY = 0.555;
const half = 0.2;
const gap = 2.2;
// The place of a rail at the edges, as a share of the height.
const edgeOf = (rail: number) => (rail + 0.5) / count;
const isMain = (rail: number) => rail % every === (every - 1) / 2;

const smooth = (t: number) => {
	const c = Math.min(1, Math.max(0, t));
	return c * c * c * (c * (c * 6 - 15) + 10);
};

// Every rail into the station runs through one point. Lines gather from the
// left edge, pass behind `at` side by side, and part again on the right. They
// lean away from the pointer. Trains run for a few seconds when the drawing
// comes into view and while the pointer is over it, then it rests.
export function Rails() {
	const ref = useRef<HTMLCanvasElement>(null);
	useEffect(() => {
		const canvas = ref.current;
		const host = canvas?.parentElement;
		const pen = canvas?.getContext('2d');
		if (!canvas || !host || !pen) return;
		const still = matchMedia('(prefers-reduced-motion: reduce)');
		let width = 0;
		let height = 0;
		let ink = '';
		let hot = '';
		let frame = 0;
		let until = 0;
		let clock = 0;
		let last = 0;
		// The pointer, and how strongly the rails feel it. Both ease.
		const goal = { x: 0, y: 0, pull: 0 };
		const now = { x: 0, y: 0, pull: 0 };

		const colours = () => {
			const style = getComputedStyle(canvas);
			ink = style.color;
			hot = style.getPropertyValue('--rail-hot').trim() || style.color;
		};
		const size = () => {
			const box = canvas.getBoundingClientRect();
			const scale = Math.min(2, window.devicePixelRatio || 1);
			width = box.width;
			height = box.height;
			canvas.width = Math.round(width * scale);
			canvas.height = Math.round(height * scale);
			pen.setTransform(scale, 0, 0, scale, 0, 0);
		};
		const level = (rail: number, x: number) => {
			// On a phone the words need more room between the bends.
			const reach = width < 620 ? Math.max(half, 0.37) : half;
			const left = (meetX - reach) * width;
			const right = (meetX + reach) * width;
			const middle = meetY * height + (rail - (count - 1) / 2) * gap;
			const apart =
				x < left
					? 1 - smooth(x / left)
					: x > right
						? smooth((x - right) / (width - right))
						: 0;
			const edge = edgeOf(rail) * height;
			let y = middle + (edge - middle) * apart;
			if (now.pull > 0.002) {
				const dx = x - now.x;
				const dy = y - now.y;
				const near = Math.exp(-(dx * dx + dy * dy) / 7200);
				y += (dy / 60) * near * 44 * now.pull;
			}
			return y;
		};
		const draw = () => {
			pen.clearRect(0, 0, width, height);
			const step = Math.max(6, width / 150);
			for (let rail = 0; rail < count; rail++) {
				const main = isMain(rail);
				pen.beginPath();
				for (let x = 0; x <= width + step; x += step)
					pen.lineTo(x, level(rail, x));
				pen.strokeStyle = ink;
				pen.globalAlpha = main ? 0.42 : 0.15;
				pen.lineWidth = main ? 1.3 : 0.8;
				pen.stroke();
				if (!main || still.matches) continue;
				// Two trains on each main line, at different points of the trip.
				for (const offset of [0, 0.52]) {
					const trip = (clock * 0.085 + offset + rail * 0.137) % 1;
					const head = trip * (width + 120);
					pen.beginPath();
					for (let x = head - 62; x <= head; x += 6)
						pen.lineTo(x, level(rail, x));
					pen.strokeStyle = hot;
					pen.globalAlpha = 0.95;
					pen.lineWidth = 2.6;
					pen.lineCap = 'round';
					pen.stroke();
				}
			}
			pen.globalAlpha = 1;
		};
		const tick = (time: number) => {
			const passed = Math.min(0.05, (time - last) / 1000);
			last = time;
			// Slow to a stop instead of freezing.
			clock += passed * Math.min(1, Math.max(0, (until - time) / 1400));
			const ease = 1 - Math.exp(-passed * 9);
			now.x += (goal.x - now.x) * ease;
			now.y += (goal.y - now.y) * ease;
			now.pull += (goal.pull - now.pull) * ease;
			draw();
			const moving = Math.abs(goal.pull - now.pull) > 0.004;
			frame = time < until || moving ? requestAnimationFrame(tick) : 0;
		};
		const wake = (seconds: number) => {
			until = Math.max(until, performance.now() + seconds * 1000);
			if (frame) return;
			last = performance.now();
			frame = requestAnimationFrame(tick);
		};
		const move = (e: PointerEvent) => {
			if (e.pointerType !== 'mouse' || still.matches) return;
			const box = canvas.getBoundingClientRect();
			goal.x = e.clientX - box.left;
			goal.y = e.clientY - box.top;
			if (!goal.pull) {
				now.x = goal.x;
				now.y = goal.y;
			}
			goal.pull = 1;
			wake(3);
		};
		const leave = () => {
			goal.pull = 0;
			wake(0.6);
		};

		colours();
		size();
		draw();
		const seen = new IntersectionObserver(([entry]) => {
			if (entry.isIntersecting && !still.matches) wake(4.6);
			else {
				cancelAnimationFrame(frame);
				frame = 0;
				until = 0;
			}
		});
		seen.observe(canvas);
		const resized = new ResizeObserver(() => {
			size();
			draw();
		});
		resized.observe(canvas);
		const themed = new MutationObserver(() => {
			colours();
			draw();
		});
		themed.observe(document.documentElement, { attributeFilter: ['class'] });
		host.addEventListener('pointermove', move);
		host.addEventListener('pointerleave', leave);
		return () => {
			cancelAnimationFrame(frame);
			seen.disconnect();
			resized.disconnect();
			themed.disconnect();
			host.removeEventListener('pointermove', move);
			host.removeEventListener('pointerleave', leave);
		};
	}, []);
	return <canvas ref={ref} className="rails" aria-hidden="true" />;
}
