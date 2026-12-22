import React from 'react';
import Icon from 'lucide-react/src/Icon';
import { type LucideProps, type IconNode } from 'lucide-react/src/types';
import { IconEntity } from '../theme/types';
import { renderToStaticMarkup } from 'react-dom/server';
import { IconContent } from './generateZip';

const getFallbackZip = (icons: IconEntity[], params: LucideProps) => {
  return icons.map<IconContent>((icon) => {
    const src = renderToStaticMarkup(
      <Icon
        icon={{ name: icon.name, node: icon.iconNode as IconNode }}
        {...params}
      />,
    );
    return [icon.name, src];
  });
};

export default getFallbackZip;
