import { render, screen } from '@testing-library/react';

import SaleDescription from './SaleDescription';

test('상품 설명의 허용된 서식을 표시하고 금지된 요소와 속성을 제거한다', () => {
  const value =
    '<div data-snorose-sale-description="1">' +
    '<p><strong style="color: red; position: fixed" onclick="">상품 설명</strong></p>' +
    '<ol start="3"><li>구성품</li></ol>' +
    '<p><a href="https://example.com">상품 링크</a></p>' +
    '<img src="product.png" alt="금지된 이미지"><script>/* 제거할 내용 */</script>' +
    '</div>';

  render(<SaleDescription value={value} />);

  const description = screen.getByText('상품 설명', { selector: 'strong' });
  expect(description).toHaveStyle({ color: 'red' });
  expect(description.style.position).toBe('');
  expect(description).not.toHaveAttribute('onclick');
  expect(screen.getByRole('list')).toHaveAttribute('start', '3');
  expect(screen.getByRole('link', { name: '상품 링크' })).toHaveAttribute(
    'rel',
    'noopener noreferrer'
  );
  expect(screen.queryByRole('img')).not.toBeInTheDocument();
  expect(
    screen.queryByText('/* 제거할 내용 */', { ignore: false })
  ).not.toBeInTheDocument();
});
