/** A single navigation link. `children` is reserved for M1 mega-menu/dropdowns. */
export interface NavItem {
  label: string;
  href: string;
  children?: NavItem[];
}

/** A grouped set of footer links. */
export interface FooterSection {
  title: string;
  links: NavItem[];
}
