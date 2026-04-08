import '@hzerojs/plugin-micro/browsers/MfComponent';

declare module 'umi' {
    export * from '@hzerojs/plugin-micro/browsers/MfComponent';
    // declare const useModel: string;
    // export { useModel };
}

declare global {

    declare module '*.vue' {
        import type { DefineComponent } from 'vue';

        const component: DefineComponent<any, any, any>;
        export default component;
    }

    declare module '*.css';
    declare module '*.less';
    declare module '*.svg' {
        export function ReactComponent(
            props: React.SVGProps<SVGSVGElement>,
        ): React.ReactElement;
        const url: string;
        export default url;
    };
    declare module '*.png';

    // google analytics interface
    interface GAFieldsObject {
        eventCategory: string;
        eventAction: string;
        eventLabel?: string;
        eventValue?: number;
        nonInteraction?: boolean;
    }

    interface Window {
        ga: (
            command: 'send',
            hitType: 'event' | 'pageview'
        ) => // fieldsObject: GAFieldsObject | string,
            void;
        dvaApp: any;
        microModuleScriptMap: any;
    }

    namespace JSX {
        interface Element {
          key?: any;
          scopeId?: any;
          ref?: any;
          children?: any;
          component?: any;
          dirs?: any;
          transition?: any;
          el?: any;
          anchor?: any;
          target?: any;
          targetAnchor?: any;
           suspense?: any;
           shapeFlag?: any;
           patchFlag?: any;
           appContext?: any;
        }
        interface ElementClass {
          $props?: any;
        }
    }

    namespace React {
      interface ReactElement {
        key?: any;
        scopeId?: any;
        ref?: any;
        children?: any;
        component?: any;
        dirs?: any;
        transition?: any;
        el?: any;
        anchor?: any;
        target?: any;
        targetAnchor?: any;
          suspense?: any;
          shapeFlag?: any;
          patchFlag?: any;
          appContext?: any;
      }
    }
}



// export {};