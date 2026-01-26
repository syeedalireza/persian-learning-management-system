import { render, screen, fireEvent } from '@testing-library/react';
import KPICard from './KPICard';
import { Users, BookOpen, GraduationCap } from 'lucide-react';

describe('KPICard', () => {
  const defaultProps = {
    title: 'تعداد دانش‌آموزان',
    value: 150,
    icon: Users,
    color: 'blue' as const,
  };

  it('should render card with title and value', () => {
    render(<KPICard {...defaultProps} />);

    expect(screen.getByText('تعداد دانش‌آموزان')).toBeInTheDocument();
    expect(screen.getByText('150')).toBeInTheDocument();
  });

  it('should render with string value', () => {
    render(<KPICard {...defaultProps} value="1,234" />);

    expect(screen.getByText('1,234')).toBeInTheDocument();
  });

  it('should render subtext when provided', () => {
    render(<KPICard {...defaultProps} subtext="افزایش 12% نسبت به ماه قبل" />);

    expect(screen.getByText('افزایش 12% نسبت به ماه قبل')).toBeInTheDocument();
  });

  it('should not render subtext when not provided', () => {
    render(<KPICard {...defaultProps} />);

    const container = screen.getByText('150').parentElement;
    expect(container?.querySelector('.text-xs')).not.toBeInTheDocument();
  });

  describe('Color Variants', () => {
    it('should apply red color classes', () => {
      const { container } = render(<KPICard {...defaultProps} color="red" />);
      
      const card = container.firstChild as HTMLElement;
      expect(card.className).toContain('bg-red-50');
      expect(card.className).toContain('text-red-700');
      expect(card.className).toContain('border-red-200');
    });

    it('should apply green color classes', () => {
      const { container } = render(<KPICard {...defaultProps} color="green" />);
      
      const card = container.firstChild as HTMLElement;
      expect(card.className).toContain('bg-green-50');
      expect(card.className).toContain('text-green-700');
    });

    it('should apply blue color classes', () => {
      const { container } = render(<KPICard {...defaultProps} color="blue" />);
      
      const card = container.firstChild as HTMLElement;
      expect(card.className).toContain('bg-blue-50');
      expect(card.className).toContain('text-blue-700');
    });

    it('should apply yellow color classes', () => {
      const { container } = render(<KPICard {...defaultProps} color="yellow" />);
      
      const card = container.firstChild as HTMLElement;
      expect(card.className).toContain('bg-amber-50');
      expect(card.className).toContain('text-amber-700');
    });

    it('should apply purple color classes', () => {
      const { container } = render(<KPICard {...defaultProps} color="purple" />);
      
      const card = container.firstChild as HTMLElement;
      expect(card.className).toContain('bg-purple-50');
      expect(card.className).toContain('text-purple-700');
    });
  });

  describe('Icon Rendering', () => {
    it('should render Users icon', () => {
      const { container } = render(<KPICard {...defaultProps} icon={Users} />);
      
      const svgElement = container.querySelector('svg');
      expect(svgElement).toBeInTheDocument();
    });

    it('should render BookOpen icon', () => {
      const { container } = render(<KPICard {...defaultProps} icon={BookOpen} />);
      
      const svgElement = container.querySelector('svg');
      expect(svgElement).toBeInTheDocument();
    });

    it('should render GraduationCap icon', () => {
      const { container } = render(<KPICard {...defaultProps} icon={GraduationCap} />);
      
      const svgElement = container.querySelector('svg');
      expect(svgElement).toBeInTheDocument();
    });
  });

  describe('Click Interaction', () => {
    it('should call onClick handler when clicked', () => {
      const handleClick = jest.fn();
      const { container } = render(<KPICard {...defaultProps} onClick={handleClick} />);

      const card = container.firstChild as HTMLElement;
      fireEvent.click(card);

      expect(handleClick).toHaveBeenCalledTimes(1);
    });

    it('should not call onClick if handler not provided', () => {
      const { container } = render(<KPICard {...defaultProps} />);

      const card = container.firstChild as HTMLElement;
      
      // Should not throw error when clicked without handler
      expect(() => fireEvent.click(card)).not.toThrow();
    });

    it('should have cursor-pointer class when onClick is provided', () => {
      const { container } = render(<KPICard {...defaultProps} onClick={() => {}} />);

      const card = container.firstChild as HTMLElement;
      expect(card.className).toContain('cursor-pointer');
      expect(card.className).toContain('hover:shadow-md');
    });

    it('should not have cursor-pointer class when onClick is not provided', () => {
      const { container } = render(<KPICard {...defaultProps} />);

      const card = container.firstChild as HTMLElement;
      expect(card.className).not.toContain('cursor-pointer');
    });

    it('should handle multiple clicks', () => {
      const handleClick = jest.fn();
      const { container } = render(<KPICard {...defaultProps} onClick={handleClick} />);

      const card = container.firstChild as HTMLElement;
      
      fireEvent.click(card);
      fireEvent.click(card);
      fireEvent.click(card);

      expect(handleClick).toHaveBeenCalledTimes(3);
    });
  });

  describe('Accessibility', () => {
    it('should render with proper structure', () => {
      render(<KPICard {...defaultProps} />);

      // Check if main text is rendered with proper heading
      const heading = screen.getByText('150');
      expect(heading.tagName).toBe('H3');
    });

    it('should render title as paragraph', () => {
      render(<KPICard {...defaultProps} />);

      const title = screen.getByText('تعداد دانش‌آموزان');
      expect(title.tagName).toBe('P');
    });
  });

  describe('Edge Cases', () => {
    it('should handle zero value', () => {
      render(<KPICard {...defaultProps} value={0} />);

      expect(screen.getByText('0')).toBeInTheDocument();
    });

    it('should handle negative value', () => {
      render(<KPICard {...defaultProps} value={-50} />);

      expect(screen.getByText('-50')).toBeInTheDocument();
    });

    it('should handle very large numbers', () => {
      render(<KPICard {...defaultProps} value={1234567890} />);

      expect(screen.getByText('1234567890')).toBeInTheDocument();
    });

    it('should handle empty string value', () => {
      render(<KPICard {...defaultProps} value="" />);

      const heading = screen.getByRole('heading', { level: 3 });
      expect(heading).toBeInTheDocument();
      expect(heading.textContent).toBe('');
    });

    it('should handle long title text', () => {
      const longTitle = 'این یک عنوان بسیار طولانی است که ممکن است در کارت نمایش داده شود';
      render(<KPICard {...defaultProps} title={longTitle} />);

      expect(screen.getByText(longTitle)).toBeInTheDocument();
    });

    it('should handle long subtext', () => {
      const longSubtext = 'این یک متن فرعی بسیار طولانی است که شامل اطلاعات اضافی در مورد این شاخص می‌باشد';
      render(<KPICard {...defaultProps} subtext={longSubtext} />);

      expect(screen.getByText(longSubtext)).toBeInTheDocument();
    });
  });
});
