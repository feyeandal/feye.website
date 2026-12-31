const visit = require('unist-util-visit')
const sizeOf = require('image-size')
const fs = require('fs')

module.exports = (options) => (tree) => {
  visit(
    tree,
    // only visit p tags that contain an img element
    (node) => node.type === 'paragraph' && node.children.some((n) => n.type === 'image'),
    (node) => {
      const imageNode = node.children.find((n) => n.type === 'image')

      // only local files
      if (fs.existsSync(`${process.cwd()}/public${imageNode.url}`)) {
        const dimensions = sizeOf(`${process.cwd()}/public${imageNode.url}`)

        const MAX_HEIGHT = 500
        const MAX_WIDTH = 700
        const scale = Math.min(MAX_HEIGHT / dimensions.height, MAX_WIDTH / dimensions.width, 1)
        const width = Math.round(dimensions.width * scale)
        const height = Math.round(dimensions.height * scale)

        // Convert original node to next/image
        ;(imageNode.type = 'mdxJsxFlowElement'),
          (imageNode.name = 'Image'),
          (imageNode.attributes = [
            { type: 'mdxJsxAttribute', name: 'alt', value: imageNode.alt },
            { type: 'mdxJsxAttribute', name: 'src', value: imageNode.url },
            { type: 'mdxJsxAttribute', name: 'width', value: width },
            { type: 'mdxJsxAttribute', name: 'height', value: height },
          ])

        // Change node type from p to div to avoid nesting error, center the image
        node.type = 'div'
        node.children = [imageNode]
        node.data = {
          hProperties: { className: 'post-image' },
        }
      }
    }
  )
}
