#
# DataTables build environment variables and common functions
#

INCLUDE_SCRIPT_DIR=$( cd -- "$( dirname -- "${BASH_SOURCE[0]}" )" &> /dev/null && pwd )
JSHINT="/usr/bin/jshint"
SASS="${INCLUDE_SCRIPT_DIR}/../node_modules/.bin/sass"
ESLINT="${INCLUDE_SCRIPT_DIR}/../node_modules/.bin/eslint"
UGLIFY="${INCLUDE_SCRIPT_DIR}/../node_modules/.bin/uglifyjs"


# CSS styling frameworks that DataTables supports
FRAMEWORKS=(
	'bootstrap6'
	'bootstrap5'
	'bootstrap4'
	'bootstrap'
	'bulma'
	'foundation'
	'jqueryui'
	'semanticui'
	'material'
	'uikit'
	'dataTables'
	'tailwindcss'
)


# $1 - string - file to get the version from
function version_from_file {
	VERSION=$(grep "version.*[0-9]\+[.][0-9]\+[.][0-9]" $1 | perl -nle'print $& if m{\d+\.\d+\.\d+(\-\w*(\.\d+)?)?}')
	echo -e "$VERSION"
}

function dt_version {
	VERSION=$(version_from_file ~/DataTablesSrc/js/ext/index.ts)
	echo -e "$VERSION"
}

# $1 - string - section name to echo
function echo_section {
	# Cyan
	printf "\033[0;36m  %s\033[0m \n" "$1"
}

# $1 - string - message to echo
function echo_msg {
	# Green
	printf "\033[0;32m    %s\033[0m \n" "$1"
}

# $1 - string - error to echo
function echo_error {
	# Red
	printf "\033[0;31m  %s\033[0m \n" "$1"
}

# Will compress a CSS file using SASS, saving the new file into the same
# directory as the uncompressed file, but with `.min.css` as the extension.
#
# $1 - string - Full path to the file to compress
function css_compress {
	# Only compresses CSS at the moment
	if [ -z "$DT_DEBUG" ]; then
		local FILE=$(basename $1 .css)
		local DIR=$(dirname $1)

		echo_msg "CSS compressing $FILE.css"
		$SASS --no-charset --stop-on-error --style compressed $DIR/$FILE.css > $DIR/$FILE.min.css

		# compressed style will add a UTF8 BOM which messes with concatenation - remove it.
		sed -i '1s/^\xEF\xBB\xBF//' $DIR/$FILE.min.css
		
		echo_msg "  File size: $(ls -l $DIR/$FILE.min.css | awk -F" " '{ print $5 }')"
	fi
}

# Compile a SCSS file
#
# $1 - string - Full path to the file to compile
function scss_compile {
	local FILE=$(basename $1 .scss)
	local DIR=$(dirname $1)

	echo_msg "SCSS compiling $FILE.scss"
	$SASS --no-charset --stop-on-error --style expanded $DIR/$FILE.scss > $DIR/$FILE.css

	css_compress $DIR/$FILE.css
}

# Compile SCSS files for a specific extension and the supported frameworks
#
# $1 - string - Extension name (camelCase)
# $2 - string Build directory where the CSS files should be created
function css_frameworks {
	local EXTN=$1
	local DIR=$2

	for FRAMEWORK in ${FRAMEWORKS[*]}; do
		if [ -e $DIR/$1.$FRAMEWORK.scss ]; then
			scss_compile $DIR/$EXTN.$FRAMEWORK.scss
			rm $DIR/$EXTN.$FRAMEWORK.scss
		fi
	done
}

# Compress JS files for a specific extension and the supported frameworks
#
# $1 string - Extension name (camelCase)
# $2 string - Build directory where the JS min files should be created
# $3 string - Version
# $4 string - Require libs `FW` will be replaced with the framework code
function js_frameworks {
	local EXTN=$1
	local DIR=$2
	local VERSION=$3
	local REQUIRE=$4

	for FRAMEWORK in ${FRAMEWORKS[*]}; do
		if [ -e $DIR/$1.$FRAMEWORK.js ]; then
			js_wrap $DIR/$EXTN.$FRAMEWORK.js "$VERSION" "$REQUIRE"
		fi
	done
}

# Wrap a source file for ES and UMD loaders
# Note that this is not used by DataTables core itself
# (although the styling frameworks do).
#
# $1 - string - Full path to the file to wrap
# $2 - string - Version
# $3 - string - Require libs
function js_wrap {
	local FULL=$1
	local VERSION=$2
	local REQUIRE=$3

	local EXTN="${FULL##*.}"
	local FILE=$(basename $1 ".${EXTN}")
	local DIR=$(dirname $1)
	local WRAPPER="${SCRIPT_DIR}/wrapper.js"
	local TYPE="extension"

	if [ ! -z "$DT_DIR" ]; then
		WRAPPER="$DT_DIR/build/wrapper.js"
	fi

	if [ $IS_DATATABLE_BUILD ]; then
		TYPE="datatables"
	fi

	echo_msg "JS processing $FILE"

	echo_msg "  Creating ES module"
	node $WRAPPER $FULL es $TYPE $VERSION $DIR/$FILE "$REQUIRE"
	js_compress "$DIR/$FILE.mjs"

	echo_msg "  Creating UMD"
	node $WRAPPER $FULL umd $TYPE $VERSION $DIR/$FILE "$REQUIRE"
	js_compress "$DIR/$FILE.js"
}


# Will compress a JS file, saving the new file into the
# same directory as the uncompressed file, but with `.min.`
# added into the file's extension
#
# $1 - string - Full path to the file to compress
# $2 - string - Require libs
function js_compress {
	local LOG=$2

	if [ -z "$DT_DEBUG" ]; then
		local FULL=$1
		local COMP_EXTN="${FULL##*.}"
		local FILE=$(basename $1 ".${COMP_EXTN}")
		local DIR=$(dirname $1)

		echo_msg "  Minification - $COMP_EXTN"

		cp $DIR/$FILE.$COMP_EXTN /tmp/$FILE.$COMP_EXTN

		if [ -e $UGLIFY ]; then
			$UGLIFY /tmp/$FILE.$COMP_EXTN -c -m --comments /^!/ -o /tmp/$FILE.min.$COMP_EXTN 

			mv /tmp/$FILE.min.$COMP_EXTN $DIR/$FILE.min.$COMP_EXTN
			rm /tmp/$FILE.$COMP_EXTN

			echo_msg "    File size: $(ls -l $DIR/$FILE.min.$COMP_EXTN | awk -F" " '{ print $5 }')"
		else 
			echo_error "NO UGLIFY - PLEASE RUN npm install"
		fi
	fi
}

# $1 - string - Full path to input file
# $2 - string - Full path to use for the output file
function js_require {
	local IN_FILE=$(basename $1)
	local DIR=$(dirname $1)
	local OUT=$2
	local CURR_DIR=$(pwd)

	cd $DIR

	OLD_IFS=$IFS
	IFS='%'

	cp $IN_FILE $IN_FILE.build
	grep "_buildInclude('" $IN_FILE.build > /dev/null

	while [ $? -eq 0 ]; do
		REQUIRE=$(grep "_buildInclude('" $IN_FILE.build | head -n 1)

		SPACER=$(echo ${REQUIRE} | cut -d _ -f 1)
		FILE=$(echo ${REQUIRE} | sed -e "s#^.*_buildInclude('##g" -e "s#');##")
		DIR=$(echo ${FILE} | cut -d \. -f 1)

		sed "s#^#${SPACER}#" < ${DIR}/${FILE} > ${DIR}/${FILE}.build

		sed -e "/${REQUIRE}/r ${DIR}/${FILE}.build" -e "/${REQUIRE}/d" < $IN_FILE.build > $IN_FILE.out
		mv $IN_FILE.out $IN_FILE.build

		rm ${DIR}/${FILE}.build

		grep "_buildInclude('" $IN_FILE.build > /dev/null
	done

	mv $IN_FILE.build $OUT

	IFS=$OLD_IFS

	cd $CURR_DIR
}

# Run JSHint over a JS file
#
# $1 - string - Full path to input file
function js_hint {
	FILE=$1
	DIR="$( cd "$( dirname "${BASH_SOURCE[0]}" )" && pwd )"

	# JSHint
	if [ -e $JSHINT ]; then
		$JSHINT --config $DIR/jshint.config $FILE

		if [ $? -eq 0 ]; then
			echo_msg "JSHint passed"
		else
			echo_error "JSHint failed"
		fi
	else
		echo_error "JSHint not installed at $JSHINT - skipping"
	fi
}

# Process XML example files into HTML files - in place! The XML files will be
# removed.
#
# $1 - string - Path to the examples to processing - note that /examples is
#               added automatically
function examples_process {
	if [ "$BUILD_TYPE" = "release" ]; then
		CDN="--cdn"
	else
		CDN=""
	fi

	if [ "$DT_DEBUG" ]; then
		MIN=""
	else
		MIN="--minified"
	fi

	echo_msg "  Examples"

	php ${DT_SRC}/build/examples.php \
		-d \
		-o $1 \
		-u ${DT_SRC}/build/templates/example_index.html \
		-t ${DT_SRC}/build/templates/example.html \
		-c "demo:${DT_BUILT}/examples/resources/demo.css" \
		-j "demo:${DT_BUILT}/examples/resources/demo.js" \
		-c "syntax:${DT_BUILT}/examples/resources/styles/syntax.css" \
		-j "syntax:${DT_BUILT}/examples/resources/syntax.js" \
		-m "${DT_BUILT}" \
		-l "css:syntax css:demo js:syntax js:demo" \
		$CDN $MIN
}

# Standard build process for DataTable's extensions
#
# $1 - string - Extension name (currently unused)
# $2 - string - File name
# $3 - boolean - Flag to indicate if the built `dist` should be removed or not
function ts_extension {
	NAME=$1
	FILENAME=$2
	DONT_REMOVE=$3
	MODULE_NAME=$(echo "$FILENAME" | tr '[:upper:]' '[:lower:]')
	SRCDIR="src"

	if [ -d js ]; then
		SRCDIR="js"
	fi

	# JS - compile and then copy into place
	$DT_SRC/node_modules/typescript/bin/tsc -p ./tsconfig.json

	$DT_SRC/node_modules/rollup/dist/bin/rollup \
		--config rollup.config.mjs

	# Get the version from the file
	VERSION=$(grep "version.*[0-9]\+[.][0-9]\+[.][0-9]" dist/dataTables.$FILENAME.js | perl -nle'print $& if m{\d+\.\d+\.\d+(\-\w*(\.\d+)?)?}')

	rsync -r dist/dataTables.$FILENAME.js $OUT_DIR/js/

	# Some use TS files for the integration, some use plain JS files
	if [ -d dist/integrations ]; then
		rsync -r dist/integrations/$FILENAME.*.js $OUT_DIR/js/
	fi

	if [ -e ${SRCDIR}/integrations/$FILENAME.dataTables.js ]; then
		rsync -r ${SRCDIR}/integrations/$FILENAME.*.js $OUT_DIR/js/
	fi

	js_frameworks $FILENAME $OUT_DIR/js $VERSION "datatables.net-FW datatables.net-$MODULE_NAME"
	js_wrap $OUT_DIR/js/dataTables.$FILENAME.js $VERSION "datatables.net"

	# Move types across, single file was built by rollup
	if [ -d $OUT_DIR/types ]; then
		rm -r $OUT_DIR/types		
	fi
	mkdir $OUT_DIR/types

	cp dist/types.d.ts $OUT_DIR/types
	cp types/$FILENAME*.d.ts $OUT_DIR/types

	if [ -z "$DONT_REMOVE" ]; then
		rm -r dist
	fi
}