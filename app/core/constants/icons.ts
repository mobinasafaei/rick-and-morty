import search from '~/assets/icons/search-normal.svg?url'
import chevronLeft from '~/assets/icons/keyboard_arrow_left.svg?url'
import chevronRight from '~/assets/icons/keyboard_arrow_right.svg?url'
import doubleLeft from '~/assets/icons/keyboard_double_arrow_left.svg?url'
import doubleRight from '~/assets/icons/keyboard_double_arrow_right.svg?url'
import episode from '~/assets/icons/featured_play_list.svg?url'
import location from '~/assets/icons/location_on.svg?url'

export const icons = {
  search,
  'chevron-left': chevronLeft,
  'chevron-right': chevronRight,
  'chevron-double-left': doubleLeft,
  'chevron-double-right': doubleRight,
  episode,
  location,
}

export type IconName = keyof typeof icons
