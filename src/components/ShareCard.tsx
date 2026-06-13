'use client';

import { useState, useEffect, useRef } from 'react';
import { format } from 'date-fns';

interface Question {
  id: number;
  date: string;
  question: string;
  my_answer: string | null;
  reference_answer: string | null;
}

export function ShareCard({ 
  questions, 
  onClose 
}: { 
  questions: Question[];
  onClose: () => void;
}) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [isGenerating, setIsGenerating] = useState(true);
  const [opacity, setOpacity] = useState(0);

  useEffect(() => {
    requestAnimationFrame(() => setOpacity(1));
    generateCard();
  }, []);

  const generateCard = async () => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const scale = 3;
    const width = 300;
    const padding = 28;
    const lineHeight = 18;
    
    const displayQuestions = questions.slice(0, 5);
    
    // 动态计算每个问题的高度
    const measureQuestionHeight = (questionText: string): number => {
      const maxWidth = width - padding * 2 - 20;
      ctx.font = '300 12px Georgia, serif';
      
      let lines = 1;
      let currentLine = '';
      
      for (const char of questionText) {
        const testLine = currentLine + char;
        if (ctx.measureText(testLine).width > maxWidth) {
          lines++;
          currentLine = char;
        } else {
          currentLine = testLine;
        }
      }
      
      return lines * lineHeight + 20;
    };
    
    // 先测量所有问题高度
    let questionsTotalHeight = 0;
    displayQuestions.forEach((q, i) => {
      questionsTotalHeight += measureQuestionHeight(q.question);
      if (i < displayQuestions.length - 1) questionsTotalHeight += 8;
    });
    
    const headerHeight = 140;
    const footerHeight = 60;
    const totalHeight = headerHeight + questionsTotalHeight + footerHeight + 10;
    
    canvas.width = width * scale;
    canvas.height = totalHeight * scale;
    canvas.style.width = `${width}px`;
    canvas.style.height = `${totalHeight}px`;
    
    ctx.scale(scale, scale);

    // 温暖米白背景
    ctx.fillStyle = '#FFFCF5';
    ctx.fillRect(0, 0, width, totalHeight);

    // 极细微纹理
    for (let i = 0; i < 200; i++) {
      ctx.fillStyle = `rgba(80, 70, 60, ${Math.random() * 0.006})`;
      ctx.fillRect(Math.random() * width, Math.random() * totalHeight, 0.5, 0.5);
    }

    // 顶部撕裂边缘
    drawTearEdge(ctx, width, 0, false);
    
    let y = 60;

    // === HEADER - 百分百还原主页面日期布局 ===
    // 主页面CSS：
    // 月份: text-5xl(48px) font-medium(500) translate-x-[3px]
    // 分隔点: text-xl(20px) opacity-20 mx-1.5(左右各6px)
    // 日期: 48px font-light(300) -translate-x-[1px] translate-y-[28px]
    // flex items-baseline: 先基线对齐，再应用translate
    
    const today = new Date();
    const month = format(today, 'M');
    const day = format(today, 'd');
    
    const monthFont = '500 48px Georgia, "Times New Roman", serif';
    const dotFont = '400 20px Georgia, serif';
    const dayFont = '300 48px Georgia, serif';
    
    // 测量宽度
    ctx.font = monthFont;
    const monthW = ctx.measureText(month).width;
    
    ctx.font = dotFont;
    const dotW = ctx.measureText('·').width;
    
    ctx.font = dayFont;
    const dayW = ctx.measureText(day).width;
    
    // mx-1.5 = margin-left: 6px, margin-right: 6px
    const mlr = 6;
    const totalW = monthW + mlr + dotW + mlr + dayW;
    
    // 整体居中
    let x = (width - totalW) / 2;
    
    ctx.textAlign = 'left';
    ctx.textBaseline = 'alphabetic';
    
    // 月份 - translate-x-[3px], 无translate-y
    ctx.font = monthFont;
    ctx.fillStyle = '#1A1A1A';
    ctx.fillText(month, x + 3, y);
    x += monthW + mlr;
    
    // 分隔点 - 在基线上，无translate
    ctx.font = dotFont;
    ctx.fillStyle = 'rgba(45, 45, 45, 0.2)';
    ctx.fillText('·', x, y);
    x += dotW + mlr;
    
    // 日期 - -translate-x-[1px] translate-y-[28px]
    // 先按基线对齐，再向下偏移28px
    // 用户要求：整体往左5px
    ctx.font = dayFont;
    ctx.fillStyle = '#1A1A1A';
    ctx.fillText(day, x - 1 - 5, y + 28);
    
    y += 50;

    // 虚线分隔
    ctx.save();
    ctx.strokeStyle = 'rgba(45, 45, 45, 0.08)';
    ctx.setLineDash([2, 3]);
    ctx.beginPath();
    ctx.moveTo(padding, y);
    ctx.lineTo(width - padding, y);
    ctx.stroke();
    ctx.restore();
    y += 18;

    // === QUESTIONS ===
    displayQuestions.forEach((q, index) => {
      // 序号
      ctx.font = '200 9px Georgia, serif';
      ctx.fillStyle = 'rgba(160, 130, 100, 0.5)';
      ctx.textAlign = 'left';
      ctx.textBaseline = 'alphabetic';
      ctx.fillText(String(index + 1).padStart(2, '0'), padding, y + 3);
      
      // 问题文本
      ctx.font = '300 12px Georgia, "Noto Serif SC", "Songti SC", serif';
      ctx.fillStyle = '#1A1A1A';
      
      const maxWidth = width - padding * 2 - 18;
      const lines = wrapText(ctx, q.question, maxWidth);
      
      lines.forEach((line: string, i: number) => {
        ctx.fillText(line, padding + 16, y + 3 + i * lineHeight);
      });
      
      // 思考标记
      if (q.my_answer) {
        ctx.fillStyle = 'rgba(160, 130, 100, 0.3)';
        ctx.beginPath();
        ctx.arc(width - padding - 5, y + 3, 2, 0, Math.PI * 2);
        ctx.fill();
      }
      
      y += lines.length * lineHeight + 16;
      
      // 条目分隔
      if (index < displayQuestions.length - 1) {
        ctx.strokeStyle = 'rgba(45, 45, 45, 0.05)';
        ctx.beginPath();
        ctx.moveTo(padding + 12, y);
        ctx.lineTo(width - padding - 12, y);
        ctx.stroke();
        y += 10;
      }
    });

    // 超出提示
    if (questions.length > 5) {
      ctx.font = 'italic 8px Georgia, serif';
      ctx.fillStyle = 'rgba(45, 45, 45, 0.18)';
      ctx.textAlign = 'center';
      ctx.fillText(`+${questions.length - 5} more`, width / 2, y);
      y += 6;
    }

    // === FOOTER ===
    y = totalHeight - footerHeight + 12;

    // 虚线分隔
    ctx.save();
    ctx.strokeStyle = 'rgba(45, 45, 45, 0.08)';
    ctx.setLineDash([2, 3]);
    ctx.beginPath();
    ctx.moveTo(padding, y);
    ctx.lineTo(width - padding, y);
    ctx.stroke();
    ctx.restore();
    y += 18;

    // 统计
    const qCount = questions.length;
    const tCount = questions.filter(q => q.my_answer).length;
    
    ctx.font = '10px Georgia, serif';
    ctx.fillStyle = 'rgba(45, 45, 45, 0.3)';
    ctx.textAlign = 'center';
    ctx.fillText(`${qCount} questions · ${tCount} thoughts`, width / 2, y);
    y += 16;

    // 品牌
    ctx.font = 'italic 8px Georgia, serif';
    ctx.fillStyle = 'rgba(45, 45, 45, 0.15)';
    ctx.fillText('Curiosity Diary', width / 2, y);

    // 底部撕裂边缘
    drawTearEdge(ctx, width, totalHeight - 2, true);

    setIsGenerating(false);
  };

  const drawTearEdge = (ctx: CanvasRenderingContext2D, w: number, y: number, flip = false) => {
    ctx.fillStyle = '#FFFCF5';
    ctx.beginPath();
    ctx.moveTo(0, flip ? y + 3 : y);
    
    let x = 0;
    while (x < w) {
      const step = 3 + Math.random() * 3;
      const h = 1 + Math.random() * 1.5;
      
      if (flip) {
        ctx.lineTo(x + step / 2, y + h);
        ctx.lineTo(x + step, y);
      } else {
        ctx.lineTo(x + step / 2, y - h);
        ctx.lineTo(x + step, y);
      }
      x += step;
    }
    ctx.fill();
  };

  const wrapText = (ctx: CanvasRenderingContext2D, text: string, maxW: number): string[] => {
    if (!text) return ['...'];
    
    const lines: string[] = [];
    let current = '';
    
    for (const char of text) {
      const test = current + char;
      if (ctx.measureText(test).width > maxW && current) {
        lines.push(current);
        current = char;
      } else {
        current = test;
      }
    }
    if (current) lines.push(current);
    return lines.length ? lines : ['...'];
  };

  const handleDownload = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    
    const link = document.createElement('a');
    link.download = `curiosity-${format(new Date(), 'yyyy-MM-dd')}.png`;
    link.href = canvas.toDataURL('image/png');
    link.click();
  };

  return (
    <div 
      className="fixed inset-0 z-50 flex items-center justify-center"
      style={{ 
        background: 'rgba(20, 18, 15, 0.75)',
        backdropFilter: 'blur(24px) saturate(1.1)',
        opacity,
        transition: 'opacity 0.4s ease'
      }}
      onClick={onClose}
    >
      <div 
        className="flex flex-col items-center"
        onClick={e => e.stopPropagation()}
        style={{ 
          transform: `translateY(${opacity ? 0 : 20}px)`,
          transition: 'transform 0.6s cubic-bezier(0.16, 1, 0.3, 1)'
        }}
      >
        <canvas 
          ref={canvasRef}
          className="block"
          style={{ 
            filter: 'drop-shadow(0 40px 80px rgba(0,0,0,0.35)) drop-shadow(0 16px 32px rgba(0,0,0,0.2))',
          }}
        />
        
        <div className="mt-8 flex flex-col items-center gap-5">
          {isGenerating ? (
            <div className="flex items-center gap-2 text-white/30">
              <div className="w-2.5 h-2.5 border border-white/20 border-t-white/50 rounded-full animate-spin" />
              <span className="text-[9px] tracking-[0.2em] uppercase">Generating</span>
            </div>
          ) : (
            <>
              <button
                onClick={handleDownload}
                className="group relative px-10 py-3 bg-white text-black text-[9px] font-medium tracking-[0.2em] uppercase overflow-hidden transition-all duration-400"
                style={{ borderRadius: '2px' }}
              >
                <span className="relative z-10 group-hover:text-white transition-colors duration-400">Save Image</span>
                <div className="absolute inset-0 bg-[#1A1A1A] transform scale-y-0 group-hover:scale-y-100 transition-transform duration-400 origin-bottom" />
              </button>
              
              <button
                onClick={onClose}
                className="text-white/20 hover:text-white/50 text-[9px] tracking-[0.15em] uppercase transition-colors duration-300"
              >
                Close
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
