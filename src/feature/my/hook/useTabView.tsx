import { useSearchParams } from 'react-router-dom';

import type { ReactElement, ReactNode } from 'react';

const TAB_VIEW_PARAM_KEY = 'tab';

type ViewProps<TabId extends string> = {
  view: TabId;
  children: ReactNode;
};

export default function useTabView<Tabs extends readonly { id: string }[]>(
  tabs: Tabs,
  initialTabView: Tabs[number]['id']
) {
  type TabId = Tabs[number]['id'];

  const [searchParams, setSearchParams] = useSearchParams();
  const requestedTab = searchParams.get(TAB_VIEW_PARAM_KEY) ?? initialTabView;
  const currentTabViewId = tabs.find(({ id }) => id === requestedTab)?.id;

  const changeTabView = (tab: TabId) => {
    const nextParams = new URLSearchParams(searchParams);
    nextParams.set(TAB_VIEW_PARAM_KEY, tab);
    setSearchParams(nextParams);
  };

  const View = ({ children }: ViewProps<TabId>) => <>{children}</>;

  const TabView = ({
    children,
  }: {
    children: ReactElement<ViewProps<TabId>>[];
  }) =>
    children.find((element) => element.props.view === currentTabViewId) ?? null;

  TabView.View = View;

  return { TabView, changeTabView, currentTabViewId };
}
