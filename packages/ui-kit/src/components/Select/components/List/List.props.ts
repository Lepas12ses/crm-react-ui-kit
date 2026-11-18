import { HTMLAttributes, ReactElement } from 'react';

import { type DropdownListThemeType } from '@ui-kit/components/DropdownList';

export type ListPortalProps = {
  /**
   * Select List.
   */
  children: ReactElement | JSX.Element[];
  /**
   * The container in which to define the List.
   */
  container?: Element | DocumentFragment | null;
};

export type ListProps = Omit<
  HTMLAttributes<HTMLUListElement>,
  'onSelect' | 'children'
> &
  ListPortalProps & {
    /**
     * Object with CSS theme properties.
     */
    theme: DropdownListThemeType;
    /**
     * Custom CSS class for component.
     */
    className?: string;
    /**
     * @deprecated Has no effect.
     */
    itemClassName?: string;
    /**
     * @deprecated Has no effect: the list opens with the Select,
     * use `isOpen` of the Select instead.
     */
    isOpened?: boolean;
    /**
     * @deprecated Has no effect: use `onChange` of the Select instead.
     */
    onSelect?: (index: number) => void;
    /**
     * @deprecated Has no effect: use `onOpenChange` of the Select instead.
     */
    onToggle?: (toggle: boolean) => void;
    /**
     * @deprecated Has no effect.
     */
    onHoveredIndexChange?: (index: number) => void;
    /**
     * @deprecated Has no effect.
     */
    hoveredIndex?: number;
  };
