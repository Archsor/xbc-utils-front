import React, { forwardRef, ReactNode, useImperativeHandle, useRef, useState } from 'react';
import cs from 'classnames';
import uuid from 'uuid';
import styles from './index.less';

interface ContentCardProps {
  children: ReactNode;
  className?: string;
  cardStyle?: React.CSSProperties;
}

export default forwardRef(
  (
    {
      children,
      className,
      cardStyle,
    }: ContentCardProps,
    ref,
  ) => {
    const wrapRef = useRef<HTMLDivElement>(null);

    const [otherProps, setOtherProps] = useState({});

    useImperativeHandle(
      ref,
      () => ({
        forceUpdate: () => {
          setOtherProps({
            key: uuid.v4(),
          });
        },
      }),
      [],
    );

    return (
      <div
        className={cs(styles['page-card-wrap'], className)}
        style={{
          // ...bodyStyle,
          ...cardStyle,
        }}
        {...otherProps}
        ref={wrapRef}
      >
        {children}
      </div>
    );
  },
);

// export default ContentCard
