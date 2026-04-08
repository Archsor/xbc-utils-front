import _extends from "@babel/runtime/helpers/esm/extends";
import _objectWithoutProperties from "@babel/runtime/helpers/esm/objectWithoutProperties";
import _applyDecoratedDescriptor from "@babel/runtime/helpers/esm/applyDecoratedDescriptor";
const _excluded = ["type", "c7nType"],
  _excluded2 = ["permissionList", "className"];
var _dec, _dec2, _dec3, _dec4, _class, _class2;
import React from 'react';
import PropTypes from 'prop-types';
import { Button as C7nProButton,Menu } from 'choerodon-ui/pro';
import { Button as C7nButton } from 'choerodon-ui';
import { Bind } from 'lodash-decorators';
import { PENDING, SUCCESS } from 'components/Permission/Status';
let Button = (_dec = Bind(), _dec2 = Bind(), _dec3 = Bind(), _dec4 = Bind(), _class = (_class2 = class Button extends React.Component {
  constructor(...args) {
    super(...args);
    this.state = {
      status: PENDING,
      controllerType: 'hidden'
    };
  }
  // 在 render 之前检查权限， permissionList
  // eslint-disable-next-line
  componentDidMount() {
    const _this$props$permissio = this.props.permissionList,
      permissionList = _this$props$permissio === void 0 ? [] : _this$props$permissio;
    if (permissionList !== undefined && Array.isArray(permissionList)) {
      this.check(this.props, this.context);
    }
  }

  componentWillUnmount(){
    if(this.props.keyBoard){
      window.shortcutManager?.unregister(this.props.keyBoard)
    }
  }

  /**
   * 调用 context 的 check
   * @param {object} props - 检查所需参数
   * @param {object} context - 上下文
   */
  check(props, context) {
    const _props$permissionList = props.permissionList,
      permissionList = _props$permissionList === void 0 ? [] : _props$permissionList;
    if (context.permission) {
      context.permission.check({
        permissionList
      }, this.handlePermission);
    }
  }
  handlePermission(status, controllerType = 'hidden') {
    this.setState({
      status,
      controllerType
    });
    const setPermissionIsLoading = this.props.setPermissionIsLoading;
    if (setPermissionIsLoading && typeof setPermissionIsLoading === 'function') {
      setPermissionIsLoading(false);
    }
  }
  renderButton(params = {}) {
    const _params$type = params.type,
      type = _params$type === void 0 ? '' : _params$type,
      _params$c7nType = params.c7nType,
      c7nType = _params$c7nType === void 0 ? 'button' : _params$c7nType,
      otherProps = _objectWithoutProperties(params, _excluded);
      if(params?.keyBoard){
        window.shortcutManager?.register(params.keyBoard,()=>{
          if(!params?.disabled){
            params?.onClick()
          }
        })
      }
      
       switch (type) {
            case 'text':
              return /*#__PURE__*/React.createElement("a", otherProps, params.children);
            case 'c7n-pro':
              return /*#__PURE__*/React.createElement(C7nProButton, _extends({}, otherProps, {
                type: c7nType
              }));
            case 'c7n':
              return /*#__PURE__*/React.createElement(C7nButton, _extends({}, otherProps, {
                type: c7nType
              }));
              case 'menu-drop':
                return params.children
            case 'menu':
                return React.cloneElement(params.children,{
                  ...otherProps,
                  eventKey:params.children?.key,
                  children:params.children?.props?.children
                })
            case 'lovButton':
              return params.children
            default:
              return /*#__PURE__*/React.createElement(C7nProButton, _extends({}, otherProps, {
                className: [otherProps.className, 'hzero-permission-vertical-btn'].join(' '),
                color: type === 'primary' ? 'primary' : undefined,
                type: c7nType,
                icon: (() => {
                  // icon 从 hzero-ui 转化成 c7n-ui
                  switch (otherProps.icon) {
                    case 'to-top':
                      return 'file_upload_black-o';
                    case 'plus':
                      return 'add';
                    case 'edit':
                      return 'edit-o';
                    default:
                      return otherProps.icon;
                  }
                })()
              }));
          }
        return null
  }
  extendProps() {
    const _this$props = this.props,
      permissionList = _this$props.permissionList,
      propsClass = _this$props.className,
      otherProps = _objectWithoutProperties(_this$props, _excluded2);
    const _otherProps$style = otherProps.style,
      style = _otherProps$style === void 0 ? {} : _otherProps$style;
    const _this$state = this.state,
      status = _this$state.status,
      controllerType = _this$state.controllerType;
    const className = [propsClass, 'hzero-permission-btn'].join(' ');
    // 普通按钮不做限制
    if (permissionList === undefined) {
      return this.renderButton({
        ...otherProps,
        className
      });
    }

    // 鉴权通过后的处理
    if (status === SUCCESS) {
      return this.renderButton({
        ...otherProps,
        className
      });
      // 鉴权失败
    } else if (controllerType === 'disabled') {
      // approved=false，则controllerType=disabled则禁用，其他，则隐藏
      return this.renderButton({
        ...otherProps,
        className: [className, 'hzero-permission-btn-disabled'].join(' '),
        disabled: true,
        style: {
          ...style,
          cursor: 'not-allowed',
          color: 'rgba(0,0,0,0.25)'
        }
      });
    } else {
      return null;
    }
  }
  render() {
    return this.extendProps();
  }
}, _class2.contextTypes = {
  permission: PropTypes.object
}, _class2), _applyDecoratedDescriptor(_class.prototype, "check", [_dec], Object.getOwnPropertyDescriptor(_class.prototype, "check"), _class.prototype), _applyDecoratedDescriptor(_class.prototype, "handlePermission", [_dec2], Object.getOwnPropertyDescriptor(_class.prototype, "handlePermission"), _class.prototype), _applyDecoratedDescriptor(_class.prototype, "renderButton", [_dec3], Object.getOwnPropertyDescriptor(_class.prototype, "renderButton"), _class.prototype), _applyDecoratedDescriptor(_class.prototype, "extendProps", [_dec4], Object.getOwnPropertyDescriptor(_class.prototype, "extendProps"), _class.prototype), _class);
export { Button as default };
