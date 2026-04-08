import React, { useRef, useCallback, useState, useEffect } from 'react';
import Icons from '../../../../../components/Icons';
import styles from './index.less';

const DragIM = (props) => {
  const { entryName, icon } = props;
  const divRef = useRef(null);
  const [that] = useState({
    clientX: 0,
    clientY: 0,
    flag: true,
  });

  const handleWindowMouseDown = useCallback(() => {
    that.flag = false;
    that.firstMove = true;
  }, []);

  const handleWindowMouseUp = useCallback(() => {
    window.removeEventListener('mousemove', handleMouseMove);
    that.firstMove = true;
  }, []);

  useEffect(() => {
    window.addEventListener('mousedown', handleWindowMouseDown);
    window.addEventListener('mouseup', handleWindowMouseUp);
    return () => {
      window.removeEventListener('mousedown', handleWindowMouseDown);
      window.removeEventListener('mouseup', handleWindowMouseUp);
    };
  }, []);

  const handleMouseMove = useCallback((moveEvent) => {
    if (!that.firstMove) {
      that.flag = false;

      const element = divRef.current;
      const { clientX, clientY } = that;
      const { offsetLeft, offsetTop } = element;
      const { clientX: moveX, clientY: moveY } = moveEvent;
      const { innerHeight, innerWidth } = window;
      const left = Math.min(Math.max(offsetLeft + moveX - clientX, 10), innerWidth - 75);
      const top = Math.min(Math.max(offsetTop + moveY - clientY, 10), innerHeight - 22);
      that.clientX = left;
      that.clientY = top;

      Object.assign(element.style, {
        right: `${innerWidth - left + 10}px`,
        bottom: `${innerHeight - top + 10}px`,
      });
    } else {
      that.firstMove = false;
    }
  }, []);

  const handleMouseDown = useCallback((downEvent) => {
    downEvent.stopPropagation();
    downEvent.preventDefault();
    const element = divRef.current;
    if (element) {
      const { clientX, clientY } = downEvent;
      that.clientX = clientX - 10;
      that.clientY = clientY - 10;
      that.flag = true;
      that.firstMove = true;
      window.addEventListener('mousemove', handleMouseMove);
    }
  }, []);

  const handleMouseUp = useCallback(() => {
    window.removeEventListener('mousemove', handleMouseMove);
  }, []);

  return (
    <div
      style={{
        width: '1px',
        height: '1px',
        position: 'fixed',
        bottom: '110px',
        right: '80px',
        zIndex: '999',
        cursor: 'not-allowed',
        textAlign: 'center',
      }}
      ref={divRef}
    >
      <div
        onMouseDown={handleMouseDown}
        onMouseUp={handleMouseUp}
        className={styles.popover}
        style={{
          display: 'flex',
          alignItems: 'center',
          cursor: 'not-allowed',
          width: '85px',
          fontSize: '14px',
        }}
      >
        <Icons
          type={icon || 'message'}
          size={24}
          style={{
            cursor: 'not-allowed',
            lineHeight: '32px',
            fontSize: '24px',
            height: '32px',
          }}
        />
        <span>{entryName}</span>
      </div>
    </div>
  );
};

export default DragIM;
