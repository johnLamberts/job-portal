// hooks/useConfetti.ts
import { useEffect, useRef } from "react";

const DEG_TO_RAD = Math.PI / 180;

const Utils = {
  parsePx: (value: string) => parseFloat(value.replace(/px/, "")),
  getRandomInRange: (min: number, max: number, precision = 0) => {
    const multiplier = Math.pow(10, precision);
    const randomValue = Math.random() * (max - min) + min;
    return Math.floor(randomValue * multiplier) / multiplier;
  },
  getRandomItem: (array: any[]) => array[Math.floor(Math.random() * array.length)],
  getScaleFactor: () => Math.log(window.innerWidth) / Math.log(1920),
};

class Confetti {
  constructor({ initialPosition, direction, radius, colors, emojis, svgIcon }) {
    const speedFactor = Utils.getRandomInRange(0.9, 1.7, 3) * Utils.getScaleFactor();
    this.speed = { x: speedFactor, y: speedFactor };
    this.finalSpeedX = Utils.getRandomInRange(0.2, 0.6, 3);
    this.rotationSpeed = emojis.length || svgIcon ? 0.01 : Utils.getRandomInRange(0.03, 0.07, 3) * Utils.getScaleFactor();
    this.dragCoefficient = Utils.getRandomInRange(0.0005, 0.0009, 6);
    this.radius = { x: radius, y: radius };
    this.initialRadius = radius;
    this.rotationAngle = direction === 'left' ? Utils.getRandomInRange(0, 0.2, 3) : Utils.getRandomInRange(-0.2, 0, 3);
    this.emojiRotationAngle = Utils.getRandomInRange(0, 2 * Math.PI);
    this.radiusYDirection = 'down';

    const angle = direction === 'left'
      ? Utils.getRandomInRange(82, 15) * DEG_TO_RAD
      : Utils.getRandomInRange(-15, -82) * DEG_TO_RAD;

    this.absCos = Math.abs(Math.cos(angle));
    this.absSin = Math.abs(Math.sin(angle));

    const offset = Utils.getRandomInRange(-150, 0);
    const position = {
      x: initialPosition.x + (direction === 'left' ? -offset : offset) * this.absCos,
      y: initialPosition.y - offset * this.absSin,
    };

    this.position = { ...position };
    this.initialPosition = { ...position };
    this.color = emojis.length || svgIcon ? null : Utils.getRandomItem(colors);
    this.emoji = emojis.length ? Utils.getRandomItem(emojis) : null;
    this.svgIcon = null;

    if (svgIcon) {
      this.svgImage = new Image();
      this.svgImage.src = svgIcon;
      this.svgImage.onload = () => {
        this.svgIcon = this.svgImage;
      };
    }

    this.createdAt = Date.now();
    this.direction = direction;
  }

  draw(context) {
    const { x, y } = this.position;
    const { x: radiusX, y: radiusY } = this.radius;
    const scale = window.devicePixelRatio;

    if (this.svgIcon) {
      context.save();
      context.translate(scale * x, scale * y);
      context.rotate(this.emojiRotationAngle);
      context.drawImage(this.svgIcon, -radiusX, -radiusY, radiusX * 2, radiusY * 2);
      context.restore();
    } else if (this.color) {
      context.fillStyle = this.color;
      context.beginPath();
      context.ellipse(x * scale, y * scale, radiusX * scale, radiusY * scale, this.rotationAngle, 0, 2 * Math.PI);
      context.fill();
    } else if (this.emoji) {
      context.font = `${radiusX * scale}px serif`;
      context.save();
      context.translate(scale * x, scale * y);
      context.rotate(this.emojiRotationAngle);
      context.textAlign = 'center';
      context.fillText(this.emoji, 0, radiusY / 2);
      context.restore();
    }
  }

  updatePosition(deltaTime, currentTime) {
    const elapsed = currentTime - this.createdAt;

    if (this.speed.x > this.finalSpeedX) {
      this.speed.x -= this.dragCoefficient * deltaTime;
    }

    this.position.x += this.speed.x * (this.direction === 'left' ? -this.absCos : this.absCos) * deltaTime;
    this.position.y = this.initialPosition.y - this.speed.y * this.absSin * elapsed + 0.00125 * Math.pow(elapsed, 2) / 2;

    if (!this.emoji && !this.svgIcon) {
      this.rotationSpeed -= 1e-5 * deltaTime;
      this.rotationSpeed = Math.max(this.rotationSpeed, 0);

      if (this.radiusYDirection === 'down') {
        this.radius.y -= deltaTime * this.rotationSpeed;
        if (this.radius.y <= 0) {
          this.radius.y = 0;
          this.radiusYDirection = 'up';
        }
      } else {
        this.radius.y += deltaTime * this.rotationSpeed;
        if (this.radius.y >= this.initialRadius) {
          this.radius.y = this.initialRadius;
          this.radiusYDirection = 'down';
        }
      }
    }
  }

  isVisible(canvasHeight) {
    return this.position.y < canvasHeight + 100;
  }
}

export function useConfetti(confettiKey: number) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const contextRef = useRef<CanvasRenderingContext2D | null>(null);
  const confettiList = useRef<Confetti[]>([]);
  const animationFrame = useRef<number>();
  const lastUpdated = useRef(Date.now());

  const resizeCanvas = () => {
    if (canvasRef.current) {
      canvasRef.current.width = window.innerWidth * window.devicePixelRatio;
      canvasRef.current.height = window.innerHeight * window.devicePixelRatio;
    }
  };

  const draw = () => {
    if (!contextRef.current) return;
    const ctx = contextRef.current;
    const now = Date.now();
    const deltaTime = now - lastUpdated.current;
    lastUpdated.current = now;

    ctx.clearRect(0, 0, ctx.canvas.width, ctx.canvas.height);

    confettiList.current = confettiList.current.filter((confetti) => {
      confetti.updatePosition(deltaTime, now);
      confetti.draw(ctx);
      return confetti.isVisible(ctx.canvas.height);
    });

    animationFrame.current = requestAnimationFrame(draw);
  };

  const addConfetti = () => {
    const baseY = (5 * window.innerHeight) / 7;
    const config = {
      confettiesNumber: 250,
      confettiRadius: 6,
      confettiColors: [
        "#fcf403", "#62fc03", "#f4fc03", "#03e7fc", "#03fca5", "#a503fc", "#fc03ad", "#fc03c2"
      ],
      emojies: [],
      svgIcon: null,
    };
    for (let i = 0; i < config.confettiesNumber / 2; i++) {
      confettiList.current.push(new Confetti({
        initialPosition: { x: 0, y: baseY },
        direction: "right",
        radius: config.confettiRadius,
        colors: config.confettiColors,
        emojis: config.emojies,
        svgIcon: config.svgIcon,
      }));
      confettiList.current.push(new Confetti({
        initialPosition: { x: window.innerWidth, y: baseY },
        direction: "left",
        radius: config.confettiRadius,
        colors: config.confettiColors,
        emojis: config.emojies,
        svgIcon: config.svgIcon,
      }));
    }
  };

  useEffect(() => {
    if (!canvasRef.current) return;

    if(confettiKey > 0) {
      contextRef.current = canvasRef.current.getContext("2d");
      resizeCanvas();
      addConfetti();
      animationFrame.current = requestAnimationFrame(draw);

      window.addEventListener("resize", resizeCanvas);

      return () => {
        window.removeEventListener("resize", resizeCanvas);
        if (animationFrame.current) cancelAnimationFrame(animationFrame.current);
      };
    }
    
  }, [confettiKey]);

  return canvasRef;
}
