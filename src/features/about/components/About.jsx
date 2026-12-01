import React, { Fragment } from 'react';
import Breadcrumbs from '../../../components/layouts/Breadcrumbs';
import Content from './about/Content';
import { useDocumentMeta } from '../../../utils/meta/useMeta'; // relative import

const About = () => {
    // Set page meta
    useDocumentMeta({
        title: 'About Us',
        description: 'BMG Jewellers, Madurai: one of India\'s largest 92.5 BIS hallmark silver showrooms. Our story, values and promise.',
    });

    return (
        <Fragment>
    
            <Breadcrumbs pages="About Us" />
            <Content />
     
        </Fragment>
    );
};

export default About;
