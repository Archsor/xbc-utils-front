import React from 'react';
import { Button } from 'choerodon-ui/pro';
import { Row } from 'choerodon-ui';
import { PageHeaderWrapper } from 'components/Page';

import styles from './style.less';

const Page = () => {
  return (
    <PageHeaderWrapper title="blank-template" headerProps={{
      backPath: "/public/unauthorized"
    }} >
      <div className={styles.container}>
        <Button>button</Button>
        <Row type="flex" justify="center">
          <h3>
           blank
          </h3>
        </Row>
      </div>
    </PageHeaderWrapper>
  );
};

export default Page;
