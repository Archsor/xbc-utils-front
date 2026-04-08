import React from 'react';
import { Bind } from 'lodash-decorators';
import { loadIMAsync, watchIMSetComponent } from '../../../../../customize/IM';
import TooltipContent from '../DefaultSuspensionBall/TooltipContent';
import styles from './index.less';
import DragIM from './DragIM';

export default class IM extends React.Component {
  state = { InstantMessaging: { component: null } };

  componentDidMount() {
    this.unListener = watchIMSetComponent(() => {
      this.importCard().then((res) => {
        const item = res;
        const { isOnlyOne, entryDetail, style } = this.props;
        if (item) {
          if (item.__esModule) {
            const InstantMessaging = item.default;
            this.setState({
              InstantMessaging: {
                component: (
                  <InstantMessaging isOnlyOne={isOnlyOne} entryDetail={entryDetail} style={style} />
                ),
              },
            });
          } else {
            const InstantMessaging = item;

            this.setState({
              InstantMessaging: {
                component: (
                  <InstantMessaging isOnlyOne={isOnlyOne} entryDetail={entryDetail} style={style} />
                ),
              },
            });
          }
        } else {
          this.setState({
            InstantMessaging: {
              component: null,
            },
          });
        }
      });
    }, true);
  }

  componentWillUnmount() {
    if (this.unListener) {
      this.unListener();
    }
  }

  @Bind()
  async importCard() {
    let loadCard = null;
    try {
      loadCard = await loadIMAsync('HzeroIM');
    } catch (e) {
      loadCard = null;
    }
    return loadCard;
  }

  @Bind()
  renderCard() {
    const { InstantMessaging } = this.state;
    const { entryDetail, isOnlyOne, style = {} } = this.props;
    const { icon, entryName, entryCategory } = entryDetail;
    if (InstantMessaging && InstantMessaging.component) {
      return <div>{InstantMessaging.component}</div>;
    } else {
      return isOnlyOne ? (
        <DragIM icon={icon} entryName={entryName} />
      ) : (
        <TooltipContent
          entryName={entryName}
          entryCategory={entryCategory}
          icon={icon}
          iconstyle={{
            cursor: 'not-allowed',
            lineHeight: '18px',
            fontSize: '18px',
            width: '18px',
            height: '18px',
            marginRight: '10px',
            ...style,
          }}
          popoverClassName={styles.popover}
        />
      );
    }
  }

  render() {
    return <div>{this.renderCard()}</div>;
  }
}
