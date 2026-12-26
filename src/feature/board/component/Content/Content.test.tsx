import { render, screen } from '@testing-library/react';

import Content from './Content';

describe('문의·신고 상세 본문', () => {
  it('일반 텍스트와 줄바꿈을 표시하고 URL을 링크로 만든다', () => {
    const url = 'https://example.com/help?from=support&item=1';
    render(<Content content={`문의 내용\n참고 링크 ${url}`} />);

    expect(screen.getByText('문의 내용')).toContainHTML('문의 내용<br>');
    const link = screen.getByRole('link', { name: url });
    expect(link).toHaveAttribute('href', url);
    expect(link).toHaveAttribute('rel', 'noopener noreferrer');
  });

  it('입력한 HTML을 요소와 링크로 해석하지 않는다', () => {
    const content = '<img src="example.png"><a href="/help">안내</a>';
    render(<Content content={content} />);

    expect(screen.getByText(content)).toBeInTheDocument();
    expect(screen.queryByRole('img')).not.toBeInTheDocument();
    expect(screen.queryByRole('link')).not.toBeInTheDocument();
  });
});
