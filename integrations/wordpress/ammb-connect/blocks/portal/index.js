( function ( blocks, blockEditor, components, element, i18n ) {
	'use strict';

	var el = element.createElement;
	var __ = i18n.__;
	var useBlockProps = blockEditor.useBlockProps;
	var InspectorControls = blockEditor.InspectorControls;
	var PanelBody = components.PanelBody;
	var TextControl = components.TextControl;

	blocks.registerBlockType( 'ammb-connect/portal', {
		edit: function ( props ) {
			var attributes = props.attributes;
			var setAttributes = props.setAttributes;
			var blockProps = useBlockProps( { className: 'ammb-connect-editor' } );

			return el(
				element.Fragment,
				null,
				el(
					InspectorControls,
					null,
					el(
						PanelBody,
						{ title: __( 'AMMB content', 'ammb-connect' ) },
						el( TextControl, {
							label: __( 'Heading', 'ammb-connect' ),
							value: attributes.title,
							onChange: function ( value ) { setAttributes( { title: value } ); }
						} ),
						el( TextControl, {
							label: __( 'Message', 'ammb-connect' ),
							value: attributes.message,
							onChange: function ( value ) { setAttributes( { message: value } ); }
						} ),
						el( TextControl, {
							label: __( 'Link label', 'ammb-connect' ),
							value: attributes.label,
							onChange: function ( value ) { setAttributes( { label: value } ); }
						} )
					)
				),
				el(
					'section',
					blockProps,
					el( 'h2', null, attributes.title ),
					el( 'p', null, attributes.message ),
					el( 'p', null, __( 'The approved portal link appears on the published page when configured by the site administrator.', 'ammb-connect' ) )
				)
			);
		},
		save: function () {
			return null;
		}
	} );
} )( window.wp.blocks, window.wp.blockEditor, window.wp.components, window.wp.element, window.wp.i18n );
